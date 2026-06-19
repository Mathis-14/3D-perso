/**
 * mobile-lite-v1 — mobile idle + step-05 peak + desktop hold capture.
 */
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = __dirname
const URL = process.env.FIDELITY_URL ?? 'http://localhost:3025'

const DOM_HIDE_CSS = `
  header, footer, [class*="chargeOverlay"], [class*="heroCopy"],
  [class*="heroTitle"], [class*="heroSub"], [class*="navLinks"],
  [class*="siteHeader"], [class*="heroText"] {
    opacity: 0 !important;
    pointer-events: none !important;
  }
`

async function boot(page, domHidden) {
  await page.goto(URL, { waitUntil: 'networkidle' })
  await page.waitForFunction(() => window.__arcQA != null, null, { timeout: 90000 })
  if (domHidden) await page.addStyleTag({ content: DOM_HIDE_CSS })
  await page.evaluate(() => window.__arcQA?.reset())
  await page.waitForTimeout(5500)
}

async function detonateAndWait(page, sinceDet) {
  const t0 = Date.now()
  await page.evaluate(() => {
    window.__arcQA?.charge(12)
    window.__arcQA?.detonate()
  })
  const waitMs = Math.max(0, sinceDet * 1000 - (Date.now() - t0))
  if (waitMs > 0) await page.waitForTimeout(waitMs)
}

async function main() {
  await mkdir(OUT, { recursive: true })
  const browser = await chromium.launch({ headless: true })

  try {
    const mobile = await browser.newPage({ viewport: { width: 375, height: 812 } })
    await boot(mobile, true)
    await mobile.screenshot({ path: path.join(OUT, 'mobile-step-01-idle-webgl.png'), fullPage: false })
    console.log('saved mobile idle')
    await boot(mobile, true)
    await detonateAndWait(mobile, 2.5)
    await mobile.screenshot({ path: path.join(OUT, 'mobile-sinceDet-2p50-step-05-webgl.png'), fullPage: false })
    console.log('saved mobile step-05')
    await mobile.close()

    const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    await boot(desktop, true)
    await detonateAndWait(desktop, 2.5)
    await desktop.screenshot({ path: path.join(OUT, 'desktop-sinceDet-2p50-step-05-webgl.png'), fullPage: false })
    console.log('saved desktop hold')
    await desktop.close()
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
