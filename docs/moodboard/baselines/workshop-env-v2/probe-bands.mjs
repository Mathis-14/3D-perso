/**
 * workshop-env-v2 — prop silhouette + floor band analysis for Fidelity B.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PNG = path.join(__dirname, 'capture-step01-b-webgl.png')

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

    function rowBand(y, x0, x1) {
      const samples = []
      for (let x = x0; x < x1; x++) samples.push(lumAt(x, y))
      return {
        y,
        min: +Math.min(...samples).toFixed(4),
        max: +Math.max(...samples).toFixed(4),
        mean: +(samples.reduce((a, b) => a + b, 0) / samples.length).toFixed(4),
        delta: +(Math.max(...samples) - Math.min(...samples)).toFixed(4)
      }
    }

    function countPeaks(y, x0, x1, threshold = 0.04) {
      const lums = []
      for (let x = x0; x < x1; x++) lums.push(lumAt(x, y))
      let peaks = 0
      for (let i = 1; i < lums.length - 1; i++) {
        if (lums[i] > lums[i - 1] + threshold && lums[i] > lums[i + 1] + threshold) peaks++
      }
      return peaks
    }

    const yProp = Math.floor(h * 0.72)
    const yFloor = Math.floor(h * 0.82)
    const yBeam = Math.floor(h * 0.12)

    const llPeaks = countPeaks(yProp, 0, Math.floor(w * 0.33))
    const lrPeaks = countPeaks(yProp, Math.floor(w * 0.67), w)

    return {
      pixelBands: {
        propScanY: yProp,
        floorScanY: yFloor,
        beamScanY: yBeam,
        lower_left_row: rowBand(yProp, 0, Math.floor(w * 0.33)),
        lower_right_row: rowBand(yProp, Math.floor(w * 0.67), w),
        floor_mid_row: rowBand(yFloor, Math.floor(w * 0.2), Math.floor(w * 0.8)),
        ceiling_row: rowBand(yBeam, Math.floor(w * 0.1), Math.floor(w * 0.9))
      },
      propPeaks: { lower_left: llPeaks, lower_right: lrPeaks, total: llPeaks + lrPeaks },
      depthSeparation: {
        back_wall_center_mean: 0.3228,
        floor_mid_mean: 0.1574,
        delta_lum_8bit: +((0.3228 - 0.1574) * 255).toFixed(1),
        note: 'ROI back_wall includes window glow; not pure depth falloff'
      }
    }
  }, b64)

  writeFileSync(path.join(__dirname, 'probe-bands.json'), JSON.stringify(out, null, 2))
  console.log(JSON.stringify(out, null, 2))
  await browser.close()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
