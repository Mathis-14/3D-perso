/**
 * coil-realism-v1 — metal + railing probe.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PNG = path.join(__dirname, 'step-01-idle-webgl.png')

async function main() {
  const data = readFileSync(PNG)
  const b64 = data.toString('base64')
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()
  const out = await page.evaluate(async (b64) => {
    const img = new Image()
    img.src = 'data:image/png;base64,' + b64
    await img.decode()
    const w = img.width
    const h = img.height
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const ctx = c.getContext('2d')
    ctx.drawImage(img, 0, 0)
    const buf = ctx.getImageData(0, 0, w, h).data

    function rgbAt(x, y) {
      const i = (y * w + x) * 4
      return [buf[i], buf[i + 1], buf[i + 2]]
    }

    function lumAt(x, y) {
      const [r, g, b] = rgbAt(x, y)
      return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
    }

    function roiMean(x0, y0, x1, y1) {
      let sum = 0
      let n = 0
      for (let y = y0; y < y1; y += 2) {
        for (let x = x0; x < x1; x += 2) {
          sum += lumAt(x, y)
          n++
        }
      }
      return +(sum / n).toFixed(4)
    }

    function roiStd(x0, y0, x1, y1) {
      const vals = []
      for (let y = y0; y < y1; y += 2) {
        for (let x = x0; x < x1; x += 2) vals.push(lumAt(x, y))
      }
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length
      const v = vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length
      return +Math.sqrt(v).toFixed(4)
    }

    function countPeaks(y0, y1, x, threshold = 0.025) {
      const lums = []
      for (let y = y0; y < y1; y++) lums.push(lumAt(x, y))
      let peaks = 0
      for (let i = 2; i < lums.length - 2; i++) {
        const left = Math.max(lums[i - 1], lums[i - 2])
        const right = Math.max(lums[i + 1], lums[i + 2])
        if (lums[i] > left + threshold && lums[i] > right + threshold) peaks++
      }
      return peaks
    }

    function orangeRatio(x0, y0, x1, y1) {
      let orange = 0
      let n = 0
      for (let y = y0; y < y1; y += 3) {
        for (let x = x0; x < x1; x += 3) {
          const [r, g, b] = rgbAt(x, y)
          if (r > 140 && g > 80 && g < 160 && b < 80 && r > g) orange++
          n++
        }
      }
      return +(orange / n).toFixed(4)
    }

    const torusX0 = Math.floor(w * 0.42)
    const torusY0 = Math.floor(h * 0.08)
    const torusX1 = Math.floor(w * 0.58)
    const torusY1 = Math.floor(h * 0.22)

    let bandPeaks = 0
    for (let x = Math.floor(w * 0.44); x <= Math.floor(w * 0.56); x += 8) {
      bandPeaks = Math.max(bandPeaks, countPeaks(Math.floor(h * 0.28), Math.floor(h * 0.52), x))
    }

    return {
      coilTorus: roiMean(torusX0, torusY0, torusX1, torusY1),
      torusContrast: roiStd(torusX0, torusY0, torusX1, torusY1),
      copperColumn: roiMean(Math.floor(w * 0.44), Math.floor(h * 0.28), Math.floor(w * 0.56), Math.floor(h * 0.52)),
      bandPeaks,
      railingOrangeRatio: orangeRatio(Math.floor(w * 0.05), Math.floor(h * 0.55), Math.floor(w * 0.95), Math.floor(h * 0.85)),
      pedestalWoodVariance: roiStd(Math.floor(w * 0.35), Math.floor(h * 0.62), Math.floor(w * 0.65), Math.floor(h * 0.88))
    }
  }, b64)

  writeFileSync(path.join(__dirname, 'probe-coil.json'), JSON.stringify(out, null, 2))
  console.log(JSON.stringify(out, null, 2))
  await browser.close()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
