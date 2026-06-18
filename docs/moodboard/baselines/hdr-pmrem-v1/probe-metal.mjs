/**
 * hdr-pmrem-v1 — metal + props ROI probe on step-01 webgl capture.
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

    function countSilhouettes(y, x0, x1, lumThreshold = 0.2) {
      let segments = 0
      let inSeg = false
      for (let x = x0; x < x1; x++) {
        const on = lumAt(x, y) >= lumThreshold
        if (on && !inSeg) {
          segments++
          inSeg = true
        }
        if (!on) inSeg = false
      }
      return segments
    }

    const yProp = Math.floor(h * 0.72)
    const ll = countSilhouettes(yProp, 0, Math.floor(w * 0.33))
    const lr = countSilhouettes(yProp, Math.floor(w * 0.67), w)

    return {
      coilTorus: roiMean(Math.floor(w * 0.42), Math.floor(h * 0.08), Math.floor(w * 0.58), Math.floor(h * 0.22)),
      copperColumn: roiMean(Math.floor(w * 0.44), Math.floor(h * 0.28), Math.floor(w * 0.56), Math.floor(h * 0.52)),
      upperThird: roiMean(Math.floor(w * 0.2), 0, Math.floor(w * 0.8), Math.floor(h * 0.33)),
      propPeaks: { lower_left: ll, lower_right: lr, total: ll + lr }
    }
  }, b64)

  writeFileSync(path.join(__dirname, 'probe-metal.json'), JSON.stringify(out, null, 2))
  console.log(JSON.stringify(out, null, 2))
  await browser.close()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
