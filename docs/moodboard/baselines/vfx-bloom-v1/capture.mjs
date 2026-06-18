/**
 * vfx-bloom-v1 — step-05 peak + step-06 papers capture.
 */
import { chromium } from 'playwright'
import { copyFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = __dirname
const MOODBOARD = path.resolve(__dirname, '../../v1')
const URL = process.env.FIDELITY_URL ?? 'http://localhost:3025'

const DOM_HIDE_CSS = `
  header, footer, [class*="chargeOverlay"], [class*="heroCopy"],
  [class*="heroTitle"], [class*="heroSub"], [class*="navLinks"],
  [class*="siteHeader"], [class*="heroText"] {
    opacity: 0 !important;
    pointer-events: none !important;
  }
`

async function boot(page) {
  await page.goto(URL, { waitUntil: 'networkidle' })
  await page.waitForFunction(() => window.__arcQA != null, null, { timeout: 90000 })
  await page.addStyleTag({ content: DOM_HIDE_CSS })
  await page.evaluate(() => window.__arcQA?.reset())
  await page.waitForTimeout(2500)
}

async function detonateAndWait(page, sinceDet) {
  const t0 = Date.now()
  await page.evaluate(() => {
    window.__arcQA?.charge(12)
    window.__arcQA?.detonate()
  })
  const waitMs = Math.max(0, sinceDet * 1000 - (Date.now() - t0))
  if (waitMs > 0) await page.waitForTimeout(waitMs)
  return Number(((Date.now() - t0) / 1000).toFixed(2))
}

async function main() {
  await mkdir(OUT, { recursive: true })
  await Promise.all([
    copyFile(path.join(MOODBOARD, 'step-05-overload-peak.jpg'), path.join(OUT, 'ref-step-05-overload-peak.jpg')).catch(() => {}),
    copyFile(path.join(MOODBOARD, 'step-06-overload-papers.jpg'), path.join(OUT, 'ref-step-06-overload-papers.jpg')).catch(() => {})
  ])

  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })

  try {
    await boot(page)
    const elapsed05 = await detonateAndWait(page, 2.5)
    await page.screenshot({ path: path.join(OUT, 'sinceDet-2p50-step-05-webgl.png'), fullPage: false })
    console.log('saved step-05 sinceDet≈', elapsed05)

    await boot(page)
    const elapsed06 = await detonateAndWait(page, 3.5)
    await page.screenshot({ path: path.join(OUT, 'sinceDet-3p50-step-06-webgl.png'), fullPage: false })
    console.log('saved step-06 sinceDet≈', elapsed06)
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
