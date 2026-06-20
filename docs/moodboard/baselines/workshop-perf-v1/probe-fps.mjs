/**
 * workshop-perf-v1 — idle + detonation FPS proxy via rAF delta sampling.
 */
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const URL = process.env.FIDELITY_URL ?? 'http://localhost:3025'

async function sampleFps(page, label, setup) {
  await setup()
  await page.waitForTimeout(4000)
  const stats = await page.evaluate(async () => {
    const samples = []
    let last = performance.now()
    await new Promise((resolve) => {
      let n = 0
      const tick = (t) => {
        samples.push(1000 / (t - last))
        last = t
        if (++n >= 90) resolve(null)
        else requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    samples.sort((a, b) => a - b)
    const mean = samples.reduce((a, b) => a + b, 0) / samples.length
    const p10 = samples[Math.floor(samples.length * 0.1)]
    return {
      meanFps: +mean.toFixed(1),
      p10Fps: +p10.toFixed(1),
      samples: samples.length
    }
  })
  return { label, ...stats }
}

async function main() {
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 90000 })
  await page.waitForFunction(() => window.__arcQA != null, null, { timeout: 90000 })
  await page.waitForTimeout(6000)

  const idle = await sampleFps(page, 'idle', async () => {
    await page.evaluate(() => window.__arcQA?.reset())
  })

  const detonation = await sampleFps(page, 'detonation', async () => {
    await page.evaluate(async () => {
      await new Promise((resolve) => {
        const onDet = () => {
          window.removeEventListener('hero:detonated', onDet)
          resolve(null)
        }
        window.addEventListener('hero:detonated', onDet)
        window.__arcQA?.detonate()
      })
    })
    await page.waitForTimeout(1200)
  })

  const draw = await page.evaluate(() => window.__heroRenderInfo ?? null)

  const out = { idle, detonation, renderInfo: draw, note: 'Headless SwiftShader proxy — owner confirms real browser.' }
  writeFileSync(path.join(__dirname, 'probe-fps.json'), JSON.stringify(out, null, 2))
  console.log(JSON.stringify(out, null, 2))
  await browser.close()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
