/**
 * Charge-phase arc captures — step-02 / step-03 fidelity.
 *
 * Usage (dev server already running):
 *   FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/lightning-charge-legibility-v1/capture-charge.mjs
 */
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const URL = process.env.FIDELITY_URL ?? 'http://localhost:3025'

const DESKTOP = { width: 1440, height: 900 }
const MOBILE = { width: 375, height: 812 }

const CHARGE_FRAMES = [
  { clicks: 3, tag: '03' },
  { clicks: 6, tag: '06' },
  { clicks: 9, tag: '09' },
  { clicks: 11, tag: '11' }
]

const DOM_HIDE_CSS = `
  header, footer, [class*="chargeOverlay"], [class*="heroCopy"],
  [class*="heroTitle"], [class*="heroSub"], [class*="navLinks"],
  [class*="siteHeader"], [class*="heroText"] {
    opacity: 0 !important;
    pointer-events: none !important;
  }
`

async function waitForHero(page) {
  await page.goto(URL, { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => window.__arcQA != null, null, { timeout: 90000 })
  for (const gate of ['__heroStageEnvReady', '__heroCoilMapsReady', '__heroWorkshopMapsReady']) {
    await page.waitForFunction((g) => window[g] === true, gate, { timeout: 90000 }).catch(() => {})
  }
  await page.addStyleTag({ content: DOM_HIDE_CSS })
  await page.waitForTimeout(4000)
}

async function captureAtCharge(page, outDir, clicks, filename) {
  await page.evaluate(() => window.__arcQA?.reset())
  await page.waitForTimeout(600)
  await page.evaluate((n) => window.__arcQA?.charge(n), clicks)
  await page.waitForTimeout(2200)
  await page.screenshot({ path: path.join(outDir, filename), fullPage: false })
  console.info('charge_capture_saved', { clicks, filename, outDir })
}

async function captureSuite(browser, viewport, outDir, prefix) {
  await mkdir(outDir, { recursive: true })
  const page = await browser.newPage({ viewport })
  try {
    await waitForHero(page)
    for (const frame of CHARGE_FRAMES) {
      await captureAtCharge(
        page,
        outDir,
        frame.clicks,
        `${prefix}-click-${frame.tag}-webgl.png`
      )
    }
  } finally {
    await page.close()
  }
}

async function main() {
  const desktopOut = path.join(__dirname, 'captures')
  const mobileOut = path.join(__dirname, 'captures', 'mobile')
  const browser = await chromium.launch({ headless: true })
  try {
    await captureSuite(browser, DESKTOP, desktopOut, 'charge')
    await captureSuite(browser, MOBILE, mobileOut, 'mobile-charge')
  } finally {
    await browser.close()
  }
  console.info('charge_capture_complete', { desktopOut, mobileOut })
}

main().catch((error) => {
  console.error('charge_capture_failed', error)
  process.exit(1)
})
