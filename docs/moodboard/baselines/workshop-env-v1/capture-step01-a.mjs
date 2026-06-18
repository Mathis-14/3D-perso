import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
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

async function main() {
  await mkdir(OUT, { recursive: true })
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({ viewport: VIEWPORT })
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.error('[page]', msg.text())
  })

  try {
    await page.goto(URL, { waitUntil: 'networkidle' })
    await page.waitForFunction(() => window.__arcQA != null, null, { timeout: 90000 })
    await page.waitForTimeout(2500)
    await page.evaluate(() => window.__arcQA?.reset())
    await page.waitForTimeout(1500)

    await page.screenshot({ path: path.join(OUT, 'capture-step01-full.png') })
    console.log('saved capture-step01-full.png')

    await page.addStyleTag({ content: DOM_HIDE_CSS })
    await page.waitForTimeout(300)
    await page.screenshot({ path: path.join(OUT, 'capture-step01-webgl.png') })
    console.log('saved capture-step01-webgl.png')
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
