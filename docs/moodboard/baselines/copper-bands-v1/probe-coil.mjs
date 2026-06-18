/**
 * copper-bands-v1 — band peak + column lum probe.
 * Scans x across column face (center hits strut occlusion).
 */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PNG = path.join(__dirname, 'click00-step-01-webgl.png')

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

    function lumAt(x, y) {
      const i = (y * w + x) * 4
      return (0.2126 * buf[i] + 0.7152 * buf[i + 1] + 0.0722 * buf[i + 2]) / 255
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

    function countPeaks(y0, y1, x, threshold = 0.025) {
      const lums = []
      for (let y = y0; y < y1; y++) lums.push(lumAt(x, y))
      let peaks = 0
      for (let i = 2; i < lums.length - 2; i++) {
        const left = Math.max(lums[i - 1], lums[i - 2])
        const right = Math.max(lums[i + 1], lums[i + 2])
        if (lums[i] > left + threshold && lums[i] > right + threshold) peaks++
      }
      const mean = lums.reduce((a, b) => a + b, 0) / lums.length
      return { peaks, mean: +mean.toFixed(4) }
    }

    const y0 = Math.floor(h * 0.28)
    const y1 = Math.floor(h * 0.52)

    let bestPeaks = 0
    let bestMean = 0
    let bestX = Math.floor(w * 0.5)
    for (let f = 0.44; f <= 0.56; f += 0.002) {
      const x = Math.floor(w * f)
      const { peaks, mean } = countPeaks(y0, y1, x)
      if (peaks > bestPeaks || (peaks === bestPeaks && mean > bestMean)) {
        bestPeaks = peaks
        bestMean = mean
        bestX = x
      }
    }

    return {
      coilTorus: roiMean(Math.floor(w * 0.42), Math.floor(h * 0.08), Math.floor(w * 0.58), Math.floor(h * 0.22)),
      copperColumn: bestMean,
      bandPeaks: bestPeaks,
      probeX: bestX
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
