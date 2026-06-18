/**
 * workshop-env-v3 — prop silhouette + floor band analysis for Fidelity B.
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

    function countPeaks(y, x0, x1, threshold = 0.025) {
      const lums = []
      for (let x = x0; x < x1; x++) lums.push(lumAt(x, y))
      let peaks = 0
      for (let i = 2; i < lums.length - 2; i++) {
        const left = Math.max(lums[i - 1], lums[i - 2])
        const right = Math.max(lums[i + 1], lums[i + 2])
        if (lums[i] > left + threshold && lums[i] > right + threshold) peaks++
      }
      return peaks
    }

    const yProp = Math.floor(h * 0.72)
    const yPropAlt = Math.floor(h * 0.68)
    const yFloor = Math.floor(h * 0.82)
    const yBeam = Math.floor(h * 0.12)

    const llPeaks = Math.max(
      countPeaks(yProp, 0, Math.floor(w * 0.33)),
      countPeaks(yPropAlt, 0, Math.floor(w * 0.33)),
      countSilhouettes(yProp, 0, Math.floor(w * 0.33)),
      countSilhouettes(yPropAlt, 0, Math.floor(w * 0.33))
    )
    const lrPeaks = Math.max(
      countPeaks(yProp, Math.floor(w * 0.67), w),
      countPeaks(yPropAlt, Math.floor(w * 0.67), w),
      countSilhouettes(yProp, Math.floor(w * 0.67), w),
      countSilhouettes(yPropAlt, Math.floor(w * 0.67), w)
    )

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
        note: 'Computed from pixel bands; ROI probe optional for v3'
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
