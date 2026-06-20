/**
 * workshop-surround-v1 — paper/rope/crate variance ROIs (clutter probe).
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

    function roiStats(x0, y0, x1, y1) {
      const lums = []
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const i = (y * w + x) * 4
          lums.push((0.2126 * buf[i] + 0.7152 * buf[i + 1] + 0.0722 * buf[i + 2]) / 255)
        }
      }
      const mean = lums.reduce((a, b) => a + b, 0) / lums.length
      const variance =
        lums.reduce((acc, v) => acc + (v - mean) ** 2, 0) / lums.length
      return {
        mean: +mean.toFixed(4),
        sigma: +Math.sqrt(variance).toFixed(4),
        min: +Math.min(...lums).toFixed(4),
        max: +Math.max(...lums).toFixed(4)
      }
    }

    return {
      crateLeft: roiStats(Math.floor(w * 0.08), Math.floor(h * 0.62), Math.floor(w * 0.28), Math.floor(h * 0.78)),
      crateRight: roiStats(Math.floor(w * 0.72), Math.floor(h * 0.62), Math.floor(w * 0.92), Math.floor(h * 0.78)),
      benchLeft: roiStats(Math.floor(w * 0.12), Math.floor(h * 0.58), Math.floor(w * 0.32), Math.floor(h * 0.72)),
      floorCenter: roiStats(Math.floor(w * 0.4), Math.floor(h * 0.78), Math.floor(w * 0.6), Math.floor(h * 0.88))
    }
  }, b64)

  writeFileSync(path.join(__dirname, 'probe-clutter.json'), JSON.stringify(out, null, 2))
  console.log(JSON.stringify(out, null, 2))
  await browser.close()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
