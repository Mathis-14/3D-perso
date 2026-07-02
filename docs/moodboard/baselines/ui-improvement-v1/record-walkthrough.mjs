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
  const chargeOverlay = page.locator('[class*="chargeOverlay"]').first()
  await chargeOverlay.waitFor({ state: 'visible', timeout: 30000 })
  await page.locator('[role="progressbar"]').waitFor({ state: 'visible', timeout: 15000 })
  await page.waitForTimeout(800)

  const box = await chargeOverlay.boundingBox()
  if (!box) throw new Error('Charge overlay not found')

  const clickBand = { x: box.width / 2, y: box.height / 2 }

  // Stepped charge — dwell at signal/reveal so arcs read on video (clicks 3, 6, 9).
  for (const targetClicks of [3, 6, 9, 11]) {
    while (
      Number(
        await page.locator('[role="progressbar"]').getAttribute('aria-valuenow')
      ) < targetClicks
    ) {
      await chargeOverlay.click({ force: true, position: clickBand })
      await page.waitForTimeout(160)
    }
    await page.waitForTimeout(targetClicks <= 6 ? 2400 : 1800)
  }

  // Final click triggers detonation at 12/12.
  await chargeOverlay.click({ force: true, position: clickBand })
  await page.waitForTimeout(400)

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
