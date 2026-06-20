/**
 * workshop-explosion-v1 — step-04 sinceDet captures (webgl).
 */
import { chromium } from 'playwright'
import { copyFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = __dirname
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

const CAPTURES = [
  { sinceDet: 0.5, name: 'click00-step-04-sinceDet-0.5-webgl.png' },
  { sinceDet: 1.0, name: 'click00-step-04-sinceDet-1.0-webgl.png' },
  { sinceDet: 2.5, name: 'click00-step-04-sinceDet-2.5-webgl.png' }
]

async function waitForHero(page) {
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 90000 })
  await page.waitForFunction(() => window.__arcQA != null, null, { timeout: 90000 })
  for (const gate of ['__heroStageEnvReady', '__heroCoilMapsReady', '__heroWorkshopMapsReady']) {
    await page.waitForFunction((g) => window[g] === true, gate, { timeout: 90000 }).catch(() => {})
  }
  await page.addStyleTag({ content: DOM_HIDE_CSS })
  await page.waitForTimeout(1500)
}

async function captureAtSinceDet(page, sinceDet, name) {
  await waitForHero(page)

  const detPerfMs = await page.evaluate(async () => {
    return new Promise((resolve) => {
      const onDet = () => {
        window.removeEventListener('hero:detonated', onDet)
        resolve(performance.now())
      }
      window.addEventListener('hero:detonated', onDet)
      window.__arcQA?.detonate()
    })
  })

  const targetMs = detPerfMs + sinceDet * 1000
  const waitMs = Math.max(0, targetMs - (await page.evaluate(() => performance.now())))
  if (waitMs > 0) await page.waitForTimeout(waitMs)

  const elapsed = await page.evaluate((det) => (performance.now() - det) / 1000, detPerfMs)
  await page.screenshot({ path: path.join(OUT, name), fullPage: false })
  console.log(`sinceDet≈${elapsed.toFixed(2)}s → ${name}`)
}

async function main() {
  await mkdir(OUT, { recursive: true })
  const moodboardDir = path.resolve(__dirname, '../../v1')
  await copyFile(
    path.join(moodboardDir, 'step-04-explosion-smoke.jpg'),
    path.join(OUT, 'ref-step-04-explosion-smoke.jpg')
  ).catch(() => {})

  const browser = await chromium.launch({
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  })
  const page = await browser.newPage({ viewport: VIEWPORT })

  try {
    for (const cap of CAPTURES) {
      await captureAtSinceDet(page, cap.sinceDet, cap.name)
    }
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
