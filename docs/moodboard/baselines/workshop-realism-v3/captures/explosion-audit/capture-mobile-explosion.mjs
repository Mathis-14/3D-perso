/**
 * Mobile explosion audit — 375×812 webgl captures at sinceDet targets.
 */
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.join(__dirname, 'screenshots', 'mobile')
const URL = process.env.FIDELITY_URL ?? 'http://localhost:3025'

const DOM_HIDE_CSS = `
  header, footer, [class*="chargeOverlay"], [class*="heroCopy"],
  [class*="heroTitle"], [class*="heroSub"], [class*="navLinks"],
  [class*="siteHeader"], [class*="heroText"] {
    opacity: 0 !important;
    pointer-events: none !important;
  }
`

const SINCE_DET_TARGETS = [0.9, 1.2, 1.5, 1.8, 2.0, 2.5, 2.8, 3.0, 3.2, 3.5]

async function waitForHeroReady(page) {
  await page.goto(URL, { waitUntil: 'networkidle' })
  await page.waitForFunction(() => window.__arcQA != null, null, { timeout: 90000 })
  await page
    .waitForFunction(
      () => window.__heroStageEnvReady && window.__heroWorkshopMapsReady,
      null,
      { timeout: 90000 }
    )
    .catch(() => {})
  await page.addStyleTag({ content: DOM_HIDE_CSS })
  await page.evaluate(() => window.__arcQA?.reset())
  await page.waitForTimeout(5500)
}

async function triggerDetonation(page) {
  await page.evaluate(() => {
    window.__arcQA?.charge(12)
    window.__arcQA?.detonate()
  })
  return Date.now()
}

async function main() {
  await mkdir(OUT, { recursive: true })
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } })
  try {
    await waitForHeroReady(page)
    await page.screenshot({ path: path.join(OUT, 'mobile-pre-detonation-idle.png') })
    const t0 = await triggerDetonation(page)
    for (const target of SINCE_DET_TARGETS) {
      const waitMs = Math.max(0, target * 1000 - (Date.now() - t0))
      if (waitMs > 0) await page.waitForTimeout(waitMs)
      const tag = target.toFixed(2).replace('.', 'p')
      await page.screenshot({ path: path.join(OUT, `mobile-sinceDet-${tag}-webgl.png`) })
      console.log(`saved mobile-sinceDet-${tag}-webgl.png`)
    }
  } finally {
    await browser.close()
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
