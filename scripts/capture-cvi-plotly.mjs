#!/usr/bin/env node
/**
 * Capture CVI interactive surface screenshots for QA.
 * Requires dev server at FIDELITY_URL (default http://localhost:3004).
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT = join(__dirname, '..', 'docs', 'moodboard', 'baselines', 'cvi-plotly-v1', 'captures')
const BASE = process.env.FIDELITY_URL ?? 'http://localhost:3004'

/** @param {{ width: number; height: number }} viewport */
async function capture(viewport, name) {
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport })
  const errors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })

  await page.goto(`${BASE}/projects/p5`, { waitUntil: 'networkidle', timeout: 60000 })
  await page.waitForTimeout(2000)

  const section = page.locator('[data-showroom-theme="p5"]').first()
  await section.scrollIntoViewIfNeeded()
  await page.waitForTimeout(1500)

  await page
    .locator('[data-showroom-theme="p5"] .js-plotly-plot, [data-showroom-theme="p5"] [role="img"]')
    .first()
    .waitFor({ timeout: 15000 })
    .catch(() => undefined)

  await page.waitForTimeout(1000)
  await mkdir(OUT, { recursive: true })
  const path = join(OUT, `${name}.png`)
  await section.screenshot({ path })
  await browser.close()
  return { path, errors }
}

const viewports = [
  { width: 1440, height: 900, name: 'desktop-1440x900' },
  { width: 390, height: 844, name: 'mobile-390x844' }
]

const report = ['# CVI Plotly QA captures', '', `Base URL: ${BASE}`, '']

for (const vp of viewports) {
  const { path, errors } = await capture(vp, vp.name)
  report.push(`- ${vp.name}: ${path}`)
  if (errors.length) report.push(`  console errors: ${errors.slice(0, 3).join(' | ')}`)
}

await writeFile(join(OUT, '..', 'REPORT.md'), `${report.join('\n')}\n`)
console.info(report.join('\n'))
