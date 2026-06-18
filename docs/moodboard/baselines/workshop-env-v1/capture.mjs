import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = __dirname
const URL = process.env.FIDELITY_URL ?? 'http://localhost:3025'
const VIEWPORT = { width: 1440, height: 900 }

async function hideDomOverlay(page) {
  await page.addStyleTag({
    content: `
      header, footer, [class*="chargeOverlay"], [class*="heroCopy"],
      [class*="heroTitle"], [class*="heroSub"], [class*="navLinks"],
      [class*="siteHeader"], [class*="heroText"] { opacity: 0 !important; pointer-events: none !important; }
    `
  })
}

async function waitForHero(page) {
  await page.goto(URL, { waitUntil: 'networkidle' })
  await page.waitForFunction(() => window.__arcQA != null, null, { timeout: 60000 })
  await page.waitForTimeout(2500)
}

async function screenshot(page, name) {
  const file = path.join(OUT, name)
  await page.screenshot({ path: file, fullPage: false })
  console.log('saved', file)
  return file
}

async function main() {
  await mkdir(OUT, { recursive: true })

  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({ viewport: VIEWPORT })
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.error('[page]', msg.text())
  })

  try {
    await waitForHero(page)
    await page.evaluate(() => window.__arcQA?.reset())
    await page.waitForTimeout(1500)

    await screenshot(page, 'capture-step01-b-full.png')

    await hideDomOverlay(page)
    await page.waitForTimeout(300)
    await screenshot(page, 'capture-step01-b-webgl.png')
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
