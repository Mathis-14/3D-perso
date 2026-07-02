/**
 * Full UI walkthrough video — boot → charge/hold → handoff → project scroll.
 *
 * Usage (dev server already running):
 *   FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/ui-improvement-v1/record-walkthrough.mjs
 */
import { chromium } from 'playwright'
import { mkdir, readdir, rename } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const URL = process.env.FIDELITY_URL ?? 'http://localhost:3025'
const ARTIFACTS_DIR = process.env.ARTIFACTS_DIR ?? '/opt/cursor/artifacts'
const VIDEO_RAW_DIR = path.join(ARTIFACTS_DIR, 'ui-improvement-walkthrough-raw')
const VIDEO_OUT = path.join(ARTIFACTS_DIR, 'ui-improvement-walkthrough.mp4')

async function waitForServer(page, attempts = 40) {
  for (let i = 0; i < attempts; i++) {
    try {
      await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 8000 })
      return
    } catch {
      await page.waitForTimeout(1500)
    }
  }
  throw new Error(`Dev server not reachable at ${URL}`)
}

async function convertToMp4(webmPath, mp4Path) {
  await execFileAsync('ffmpeg', [
    '-y',
    '-i',
    webmPath,
    '-c:v',
    'libx264',
    '-preset',
    'fast',
    '-crf',
    '23',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    mp4Path
  ])
}

async function main() {
  await mkdir(VIDEO_RAW_DIR, { recursive: true })
  await mkdir(ARTIFACTS_DIR, { recursive: true })

  const browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: {
      dir: VIDEO_RAW_DIR,
      size: { width: 1440, height: 900 }
    }
  })
  const page = await context.newPage()

  console.info('ui_walkthrough_start', { url: URL })

  await waitForServer(page)

  // Boot gate — scrim lifts when hero assets are ready (8s max).
  await page.waitForSelector('[class*="heroBootScrim"][data-hero-boot-ready="true"]', {
    timeout: 30000
  })
  await page.waitForSelector('[class*="chargeOverlay"]', { timeout: 10000 })
  await page.waitForTimeout(800)

  const overlay = page.locator('[class*="chargeOverlay"]').first()
  const box = await overlay.boundingBox()
  if (!box) throw new Error('Charge overlay not found')

  const cx = box.x + box.width / 2
  const cy = box.y + box.height / 2

  // Pointer hold through full charge.
  await page.mouse.move(cx, cy)
  await page.mouse.down()
  await page.waitForTimeout(3400)
  await page.mouse.up()
  await page.waitForTimeout(600)

  // Ensure full charge + detonation (fallback if hold under-fires in headless).
  const stateAfterHold = await page.evaluate(
    () => document.querySelector('main')?.getAttribute('data-transition-state') ?? ''
  )
  if (stateAfterHold !== 'complete' && stateAfterHold !== 'detonating' && stateAfterHold !== 'revealing') {
    for (let i = 0; i < 14; i++) {
      await overlay.click({ force: true, position: { x: box.width / 2, y: box.height / 2 } })
      await page.waitForTimeout(120)
      const st = await page.evaluate(
        () => document.querySelector('main')?.getAttribute('data-transition-state') ?? ''
      )
      if (st === 'detonating' || st === 'revealing' || st === 'complete') break
    }
  }

  await page.waitForFunction(
    () => document.querySelector('main')?.getAttribute('data-transition-state') === 'complete',
    null,
    { timeout: 35000 }
  )
  await page.waitForTimeout(2200)

  // Scroll through project showcase + case studies inside brightStage.
  await page.evaluate(async () => {
    const stage = document.querySelector('[class*="brightStage"]')
    if (!stage) return
    const scrollSteps = [0, 520, 1100, 1900, 2800, 3800, 4800]
    for (const top of scrollSteps) {
      stage.scrollTo({ top, behavior: 'smooth' })
      await new Promise((r) => setTimeout(r, 1800))
    }
  })

  await page.waitForTimeout(2000)

  await context.close()
  await browser.close()

  const rawFiles = (await readdir(VIDEO_RAW_DIR)).filter((f) => f.endsWith('.webm'))
  if (rawFiles.length === 0) throw new Error('No Playwright video file recorded')
  const webmPath = path.join(VIDEO_RAW_DIR, rawFiles[0])
  await convertToMp4(webmPath, VIDEO_OUT)

  console.info('ui_walkthrough_complete', { mp4: VIDEO_OUT, webm: webmPath })
}

main().catch((error) => {
  console.error('ui_walkthrough_failed', error)
  process.exit(1)
})
