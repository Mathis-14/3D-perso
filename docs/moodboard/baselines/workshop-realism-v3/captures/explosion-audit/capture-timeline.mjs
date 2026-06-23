/**
 * Explosion timeline capture — workshop-realism-v3 S4 audit
 */
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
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

const FRAMES = [
  { id: '01-early-arcs', sinceDet: 0.45, label: 'early arcs / overload spike' },
  { id: '02-mid-overload', sinceDet: 1.75, label: 'mid overload / smoke ramp' },
  { id: '03-peak-overload', sinceDet: 3.0, label: 'peak overload / smoke hold end' },
  { id: '04-late-pre-flash', sinceDet: 4.2, label: 'late pre-white-flash' },
  { id: '05-flash-onset', sinceDet: 4.38, label: 'white flash onset' },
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

async function main() {
  await mkdir(OUT, { recursive: true })
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({ viewport: VIEWPORT })
  const meta = []

  try {
    for (const frame of FRAMES) {
      await waitForHero(page)
      await page.evaluate(() => window.__arcQA?.reset())
      await page.waitForTimeout(800)
      const t0 = await triggerDetonation(page)
      const actualSince = await waitSinceDet(t0, frame.sinceDet)
      const filename = `timeline-${frame.id}.png`
      await page.screenshot({ path: path.join(OUT, filename), fullPage: false })
      console.log(`saved ${filename} target=${frame.sinceDet}s actual=${actualSince.toFixed(3)}s`)
      meta.push({ ...frame, filename, targetSinceDet: frame.sinceDet, actualSinceDet: actualSince })
    }
  } finally {
    await browser.close()
  }

  await writeFile(path.join(__dirname, 'timeline-meta.json'), JSON.stringify(meta, null, 2))
  console.log('done', OUT)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
