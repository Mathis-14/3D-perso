/**
 * Main audit v1 — full MANIFEST capture matrix (DOM on/off, multi-viewport).
 *
 * Usage:
 *   npm run dev -- -p 3025
 *   CHECKPOINT=head-post-hotfix FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/main-audit-v1/capture.mjs
 */
import { chromium } from 'playwright'
import { copyFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const CHECKPOINT = process.env.CHECKPOINT ?? 'head-post-hotfix'
const OUT = path.join(__dirname, 'captures', CHECKPOINT)
const MOODBOARD = path.resolve(__dirname, '../../v1')
const URL = process.env.FIDELITY_URL ?? 'http://localhost:3025'

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 375, height: 812 }
}

const CHARGE_CLICKS = [0, 1, 3, 6, 9, 11]
const SINCE_DET_TARGETS = [0.5, 1.5, 2.5, 3.5, 4.25]

const MOODBOARD_REFS = [
  'step-01-intro-idle.jpg',
  'step-02-signal-arcs.jpg',
  'step-03-reveal-railing.jpg',
  'step-04-explosion-smoke.jpg',
  'step-05-overload-peak.jpg',
  'step-06-overload-papers.jpg'
]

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
  if (domHidden) await page.addStyleTag({ content: DOM_HIDE_CSS })
  await page.waitForTimeout(2500)
}

async function screenshot(page, name) {
  const file = path.join(OUT, name)
  await page.screenshot({ path: file, fullPage: false })
  console.log('saved', file)
  return file
}

async function chargeClicks(page, clicks) {
  await page.evaluate((c) => window.__arcQA?.charge(c), clicks)
  await page.waitForTimeout(1200)
}

async function triggerDetonation(page) {
  await page.evaluate(() => {
    window.__arcQA?.charge(12)
    window.__arcQA?.detonate()
  })
  return Date.now()
}

async function waitSinceDetWallClock(t0, target) {
  const waitMs = Math.max(0, target * 1000 - (Date.now() - t0))
  if (waitMs > 0) await new Promise((r) => setTimeout(r, waitMs))
  return ((Date.now() - t0) / 1000).toFixed(3)
}

async function captureChargeMatrix(page, viewportLabel, domMode) {
  for (const clicks of CHARGE_CLICKS) {
    await page.evaluate(() => window.__arcQA?.reset())
    await page.waitForTimeout(600)
    if (clicks > 0) await chargeClicks(page, clicks)
    const step =
      clicks === 0
        ? 'step-01'
        : clicks <= 3
          ? 'step-02'
          : clicks <= 9
            ? 'step-03'
            : 'step-04'
    const suffix = domMode === 'webgl' ? 'webgl' : 'full'
    await screenshot(
      page,
      `capture-${CHECKPOINT}-${viewportLabel}-click${String(clicks).padStart(2, '0')}-${step}-${suffix}.png`
    )
  }
}

async function captureDetonationSeries(page, viewportLabel, domMode) {
  const suffix = domMode === 'webgl' ? 'webgl' : 'full'
  for (const target of SINCE_DET_TARGETS) {
    await page.goto(URL, { waitUntil: 'networkidle' })
    await page.waitForFunction(() => window.__arcQA != null, null, { timeout: 90000 })
    if (domMode === 'webgl') await page.addStyleTag({ content: DOM_HIDE_CSS })
    await page.waitForTimeout(2500)
    await page.evaluate(() => window.__arcQA?.reset())
    await page.waitForTimeout(800)
    const t0 = await triggerDetonation(page)
    const actualSince = await waitSinceDetWallClock(t0, target)
    const tag = target.toFixed(2).replace('.', 'p')
    const step = target <= 1.35 ? 'step-04' : target <= 3.05 ? 'step-05' : 'step-06'
    await screenshot(
      page,
      `capture-${CHECKPOINT}-${viewportLabel}-sinceDet-${tag}-${step}-${suffix}.png`
    )
    console.log(`sinceDet target=${target}s actual≈${actualSince}s (${domMode})`)
  }
}

async function runViewport(browser, viewportName, viewport, domModes) {
  for (const domMode of domModes) {
    const page = await browser.newPage({ viewport })
    page.on('console', (msg) => {
      if (msg.type() === 'error') console.error('[page]', msg.text())
    })
    try {
      await waitForHero(page, domMode === 'webgl')
      await captureChargeMatrix(page, viewportName, domMode)
      await captureDetonationSeries(page, viewportName, domMode)
    } finally {
      await page.close()
    }
  }
}

async function copyRefs() {
  const refDir = path.join(OUT, 'refs')
  await mkdir(refDir, { recursive: true })
  for (const ref of MOODBOARD_REFS) {
    await copyFile(path.join(MOODBOARD, ref), path.join(refDir, ref)).catch(() => {})
  }
}

async function main() {
  await mkdir(OUT, { recursive: true })
  await copyRefs()

  console.log(`checkpoint=${CHECKPOINT} url=${URL} out=${OUT}`)

  const browser = await chromium.launch({ headless: true })
  try {
    await runViewport(browser, 'desktop', VIEWPORTS.desktop, ['webgl', 'full'])
    await runViewport(browser, 'mobile', VIEWPORTS.mobile, ['webgl', 'full'])
  } finally {
    await browser.close()
  }

  console.log('capture complete', OUT)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
