/**
 * workshop-env-v2 — Fidelity B step-01 capture (independent naming).
 * Usage: FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-env-v2/capture-step01-b.mjs
 */
import { chromium } from 'playwright'
import { copyFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = __dirname
const MOODBOARD = path.resolve(__dirname, '../../v1')
const URL = process.env.FIDELITY_URL ?? 'http://localhost:3025'
const VIEWPORT = { width: 1440, height: 900 }

const DOM_HIDE_CSS = `
  header, footer, [class*="chargeOverlay"], [class*="heroCopy"],
  [class*="heroTitle"], [class*="heroSub"], [class*="navLinks"],
  [class*="siteHeader"], [class*="heroText"] {
    opacity: 0 !important;
    pointer-events: none !important;
  }
`

async function waitForHero(page, domHidden) {
  await page.goto(URL, { waitUntil: 'networkidle' })
  await page.waitForFunction(() => window.__arcQA != null, null, { timeout: 90000 })
  await page.evaluate(() => window.__arcQA?.reset())
  if (domHidden) await page.addStyleTag({ content: DOM_HIDE_CSS })
  await page.waitForTimeout(2500)
}

async function main() {
  await mkdir(OUT, { recursive: true })
  await copyFile(
    path.join(MOODBOARD, 'step-01-intro-idle.jpg'),
    path.join(OUT, 'ref-step-01-intro-idle.jpg')
  ).catch(() => {})

  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({ viewport: VIEWPORT })
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.error('[page]', msg.text())
  })

  try {
    for (const [mode, name] of [
      [false, 'capture-step01-b-full.png'],
      [true, 'capture-step01-b-webgl.png']
    ]) {
      await waitForHero(page, mode)
      await page.screenshot({ path: path.join(OUT, name), fullPage: false })
      console.log('saved', name)
    }
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
