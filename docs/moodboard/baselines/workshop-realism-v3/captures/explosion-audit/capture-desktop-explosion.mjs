/**
 * Desktop explosion audit — 1440×900 webgl captures (S1 + explosion-end series).
 */
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.join(__dirname, 'screenshots', 'desktop')
const VIEWPORT = { width: 1440, height: 900 }
const URL = process.env.FIDELITY_URL ?? 'http://localhost:3025'

const DOM_HIDE_CSS = `
  header, footer, [class*="chargeOverlay"], [class*="heroCopy"],
  [class*="heroTitle"], [class*="heroSub"], [class*="navLinks"],
  [class*="siteHeader"], [class*="heroText"] {
    opacity: 0 !important;
    pointer-events: none !important;
  }
`

const S1_FRAMES = [
  { filename: 'desktop-overload-peak.png', sinceDet: 3.0 },
  { filename: 'desktop-papers-sheets.png', sinceDet: 3.35 },
]

const EXPLOSION_END_TARGETS = [2.5, 3.5, 4.25]

async function waitForHero(page) {
  await page.goto(URL, { waitUntil: 'networkidle' })
  await page.waitForFunction(() => window.__arcQA != null, null, { timeout: 90000 })
  for (const gate of ['__heroStageEnvReady', '__heroCoilMapsReady', '__heroWorkshopMapsReady']) {
    await page.waitForFunction((g) => window[g] === true, gate, { timeout: 90000 }).catch(() => {})
  }
  await page.addStyleTag({ content: DOM_HIDE_CSS })
  await page.waitForTimeout(6500)
}

async function triggerDetonation(page) {
  await page.evaluate(() => {
    window.__arcQA?.charge(12)
    window.__arcQA?.detonate()
  })
  return Date.now()
}

async function waitSinceDet(t0, target) {
  const waitMs = Math.max(0, target * 1000 - (Date.now() - t0))
  if (waitMs > 0) await new Promise((r) => setTimeout(r, waitMs))
  return (Date.now() - t0) / 1000
}

async function captureAtSinceDet(page, filename, sinceDet) {
  await waitForHero(page)
  await page.evaluate(() => window.__arcQA?.reset())
  await page.waitForTimeout(800)
  const t0 = await triggerDetonation(page)
  const actual = await waitSinceDet(t0, sinceDet)
  await page.screenshot({ path: path.join(OUT, filename), fullPage: false })
  console.log(`saved ${filename} target=${sinceDet}s actual=${actual.toFixed(3)}s`)
}

async function main() {
  await mkdir(OUT, { recursive: true })
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({ viewport: VIEWPORT })
  try {
    for (const frame of S1_FRAMES) {
      await captureAtSinceDet(page, frame.filename, frame.sinceDet)
    }
    for (const target of EXPLOSION_END_TARGETS) {
      const tag = target.toFixed(2).replace('.', 'p')
      await captureAtSinceDet(page, `capture-explosion-end-sinceDet-${tag}-webgl.png`, target)
    }
  } finally {
    await browser.close()
  }
  console.log('done', OUT)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
