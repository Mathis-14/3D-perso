/**
 * workshop-props-v2 — draw call probe via hero QA hook
 */
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const URL = process.env.FIDELITY_URL ?? 'http://localhost:3025'

async function main() {
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.goto(URL, { waitUntil: 'networkidle' })
  await page.waitForFunction(() => window.__arcQA != null, null, { timeout: 90000 })
  await page.waitForTimeout(8000)

  const out = await page.evaluate(() => {
    const info = window.__heroRenderInfo
    return {
      renderCalls: info?.calls ?? null,
      triangles: info?.triangles ?? null,
      canvasPresent: !!document.querySelector('canvas')
    }
  })

  writeFileSync(path.join(__dirname, 'probe-drawcalls.json'), JSON.stringify(out, null, 2))
  console.log(JSON.stringify(out, null, 2))
  await browser.close()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
