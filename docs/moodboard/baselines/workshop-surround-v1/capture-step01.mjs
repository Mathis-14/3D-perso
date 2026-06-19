/**
 * workshop-surround-v1 — step-01 idle capture (env-only DOM hide).
 * Usage: FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/workshop-surround-v1/capture-step01.mjs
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

async function waitForHero(page, domHidden) {
  await page.goto(URL, { waitUntil: 'networkidle' })
  await page.waitForFunction(() => window.__arcQA != null, null, { timeout: 90000 })
  await page.evaluate(() => window.__arcQA?.reset())
  await page
    .waitForFunction(() => window.__heroStageEnvReady === true, null, { timeout: 90000 })
    .catch(() => {})
  await page
    .waitForFunction(() => window.__heroCoilMapsReady === true, null, { timeout: 90000 })
    .catch(() => {})
  await page
    .waitForFunction(() => window.__heroWorkshopMapsReady === true, null, { timeout: 90000 })
    .catch(() => {})
  if (domHidden) await page.addStyleTag({ content: DOM_HIDE_CSS })
  await page.waitForTimeout(6500)
}

async function main() {
  await mkdir(OUT, { recursive: true })
  await copyFile(
    path.join(MOODBOARD, 'step-01-intro-idle.jpg'),
    path.join(OUT, 'ref-step-01-intro-idle.jpg')
  ).catch(() => {})

  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.error('[page]', msg.text())
  })

  try {
    for (const mode of ['full', 'webgl']) {
      await waitForHero(page, mode === 'webgl')
      const name = `click00-step-01-${mode}.png`
      await page.screenshot({ path: path.join(OUT, name), fullPage: false })
      console.log('saved', path.join(OUT, name))
    }
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
