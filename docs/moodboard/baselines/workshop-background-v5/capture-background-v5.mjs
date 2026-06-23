/**
 * workshop-background-v5 capture harness
 * Usage: PORT=3003 npm run dev
 *        FIDELITY_URL=http://localhost:3003 node docs/moodboard/baselines/workshop-background-v5/capture-background-v5.mjs
 */
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.join(__dirname, 'screenshots')
const URL = process.env.FIDELITY_URL ?? 'http://localhost:3003'

const DOM_HIDE_CSS = `
  header, footer, [class*="chargeOverlay"], [class*="heroCopy"],
  [class*="heroTitle"], [class*="heroSub"], [class*="navLinks"],
  [class*="siteHeader"], [class*="heroText"] {
    opacity: 0 !important;
    pointer-events: none !important;
  }
`

const SHOTS = [
  { name: 'idle-desktop-1440x900-webgl.png', w: 1440, h: 900, idle: true },
  { name: 'idle-mobile-375x812-webgl.png', w: 375, h: 812, idle: true },
  { name: 'signal-mid-charge-webgl.png', w: 1440, h: 900, charge: 6 },
  { name: 'step04-explosion-sinceDet-1p00-webgl.png', w: 1440, h: 900, sinceDet: 1.0 }
]

async function waitForHero(page) {
  await page.goto(URL, { waitUntil: 'networkidle' })
  await page.waitForFunction(() => window.__arcQA != null, null, { timeout: 90000 })
  for (const gate of ['__heroStageEnvReady', '__heroCoilMapsReady', '__heroWorkshopMapsReady']) {
    await page.waitForFunction((g) => window[g] === true, gate, { timeout: 90000 }).catch(() => {})
  }
  await page.addStyleTag({ content: DOM_HIDE_CSS })
  await page.waitForTimeout(6500)
}

async function main() {
  await mkdir(OUT, { recursive: true })
  const browser = await chromium.launch({ headless: true })

  try {
    for (const shot of SHOTS) {
      const page = await browser.newPage({ viewport: { width: shot.w, height: shot.h } })
      await waitForHero(page)
      if (shot.charge != null) {
        await page.evaluate((n) => window.__arcQA?.charge(n), shot.charge)
        await page.waitForTimeout(1200)
      }
      if (shot.sinceDet != null) {
        const t0 = Date.now()
        await page.evaluate(() => {
          window.__arcQA?.charge(12)
          window.__arcQA?.detonate()
        })
        const waitMs = Math.max(0, shot.sinceDet * 1000 - (Date.now() - t0))
        if (waitMs > 0) await page.waitForTimeout(waitMs)
      }
      const file = path.join(OUT, shot.name)
      await page.screenshot({ path: file, fullPage: false })
      console.log('saved', file)
      await page.close()
    }
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
