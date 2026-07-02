/**
 * Project fan card screenshot — post-handoff showcase.
 *
 * Usage (dev server already running):
 *   FIDELITY_URL=http://localhost:3025 node docs/moodboard/baselines/ui-improvement-v1/capture-project-fan.mjs
 */
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const URL = process.env.FIDELITY_URL ?? 'http://localhost:3025'
const ARTIFACTS_DIR = process.env.ARTIFACTS_DIR ?? '/opt/cursor/artifacts'
const OUT = path.join(ARTIFACTS_DIR, 'project-fan-cards.png')

async function main() {
  await mkdir(ARTIFACTS_DIR, { recursive: true })
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  try {
    await page.goto(URL, { waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => window.__arcQA != null, null, { timeout: 90000 })
    await page.evaluate(() => {
      window.__arcQA?.charge(12)
      window.__arcQA?.detonate()
    })
    await page.waitForFunction(
      () => document.querySelector('main')?.getAttribute('data-transition-state') === 'complete',
      null,
      { timeout: 45000 }
    )
    await page.waitForTimeout(1200)
    const fan = page.locator('[aria-label="Project cards"]')
    await fan.waitFor({ state: 'visible', timeout: 15000 })
    await fan.screenshot({ path: OUT })
    console.info('project_fan_capture_complete', { out: OUT })
  } finally {
    await browser.close()
  }
}

main().catch((error) => {
  console.error('project_fan_capture_failed', error)
  process.exit(1)
})
