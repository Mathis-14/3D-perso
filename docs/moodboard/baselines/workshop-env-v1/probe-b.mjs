import { chromium } from 'playwright'
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const URL = process.env.FIDELITY_URL ?? 'http://localhost:3025'

function roiStats(buf, w, h, x0, y0, x1, y1) {
  let lum = 0
  let n = 0
  let dark = 0
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * w + x) * 4
      const r = buf[i]
      const g = buf[i + 1]
      const b = buf[i + 2]
      const l = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
      lum += l
      n++
      if (l < 0.05) dark++
    }
  }
  return { mean: Number((lum / n).toFixed(4)), darkRatio: Number((dark / n).toFixed(4)) }
}

function analyzePng(file) {
  // Use playwright to decode via canvas in page
  return { file, note: 'see probe output' }
}

async function main() {
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.goto(URL, { waitUntil: 'networkidle' })
  await page.waitForFunction(() => window.__arcQA != null, null, { timeout: 60000 })
  await page.evaluate(() => window.__arcQA?.reset())
  await page.waitForTimeout(2000)

  const state = await page.evaluate(() => ({
    charge: window.__arcQA?.getCharge?.() ?? null,
    phase: window.__arcQA?.getPhase?.() ?? null
  }))

  const files = [
    path.join(__dirname, 'capture-step01-b-webgl.png'),
    path.resolve(__dirname, '../../v1/step-01-intro-idle.jpg')
  ]

  const results = { state, rois: {} }
  for (const file of files) {
    const data = readFileSync(file)
    const b64 = data.toString('base64')
    const ext = file.endsWith('.jpg') ? 'jpeg' : 'png'
    const stats = await page.evaluate(
      async ({ b64, ext }) => {
        const img = new Image()
        img.src = `data:image/${ext};base64,${b64}`
        await img.decode()
        const c = document.createElement('canvas')
        c.width = img.width
        c.height = img.height
        const ctx = c.getContext('2d')
        ctx.drawImage(img, 0, 0)
        const w = c.width
        const h = c.height
        const buf = ctx.getImageData(0, 0, w, h).data
        function roi(x0, y0, x1, y1) {
          let lum = 0
          let n = 0
          let dark = 0
          for (let y = y0; y < y1; y++) {
            for (let x = x0; x < x1; x++) {
              const i = (y * w + x) * 4
              const l = (0.2126 * buf[i] + 0.7152 * buf[i + 1] + 0.0722 * buf[i + 2]) / 255
              lum += l
              n++
              if (l < 0.05) dark++
            }
          }
          return { mean: Number((lum / n).toFixed(4)), darkRatio: Number((dark / n).toFixed(4)) }
        }
        return {
          upper_third: roi(0, 0, w, Math.floor(h / 3)),
          back_wall_center: roi(Math.floor(w * 0.35), Math.floor(h * 0.05), Math.floor(w * 0.65), Math.floor(h * 0.45)),
          window_left: roi(0, Math.floor(h * 0.1), Math.floor(w * 0.25), Math.floor(h * 0.5)),
          window_right: roi(Math.floor(w * 0.75), Math.floor(h * 0.1), w, Math.floor(h * 0.5)),
          floor_mid: roi(Math.floor(w * 0.2), Math.floor(h * 0.55), Math.floor(w * 0.8), h),
          lower_left_prop: roi(0, Math.floor(h * 0.55), Math.floor(w * 0.33), h),
          lower_right_prop: roi(Math.floor(w * 0.67), Math.floor(h * 0.55), w, h),
          ceiling_beams: roi(Math.floor(w * 0.1), 0, Math.floor(w * 0.9), Math.floor(h * 0.2))
        }
      },
      { b64, ext }
    )
    results.rois[path.basename(file)] = stats
  }

  writeFileSync(path.join(__dirname, 'probe-b.json'), JSON.stringify(results, null, 2))
  console.log(JSON.stringify(results, null, 2))
  await browser.close()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
