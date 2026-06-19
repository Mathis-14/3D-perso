/**
 * mobile-lite-v1 — mobile + desktop regression probes.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

async function analyzeFile(file, rois) {
  const b64 = readFileSync(file).toString('base64')
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()
  const out = await page.evaluate(async (payload) => {
    const { b64, rois } = payload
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

    function scan(x0f, y0f, x1f, y1f, test) {
      const x0 = Math.floor(w * x0f)
      const y0 = Math.floor(h * y0f)
      const x1 = Math.floor(w * x1f)
      const y1 = Math.floor(h * y1f)
      let hits = 0
      let total = 0
      let lumSum = 0
      for (let y = y0; y < y1; y += 2) {
        for (let x = x0; x < x1; x += 2) {
          const i = (y * w + x) * 4
          const r = buf[i]
          const g = buf[i + 1]
          const b = buf[i + 2]
          const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
          lumSum += lum
          total += 1
          if (test(r, g, b)) hits += 1
        }
      }
      return {
        hits,
        ratio: +(hits / Math.max(1, total)).toFixed(4),
        meanLum: +(lumSum / Math.max(1, total)).toFixed(4)
      }
    }

    const isGreySmoke = (r, g, b) => {
      const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
      return lum > 0.12 && lum < 0.68 && Math.max(r, g, b) - Math.min(r, g, b) < 60
    }
    const isOrange = (r, g, b) => r > 140 && g > 60 && g < 210 && b < 130 && r > g * 1.12

    const result = {}
    for (const roi of rois) {
      const tests = { isGreySmoke, isOrange, meanLum: () => true }
      result[roi.name] = scan(roi.x0, roi.y0, roi.x1, roi.y1, tests[roi.test] ?? (() => true))
      if (roi.test === 'meanLum') {
        result[roi.name] = {
          meanLum: result[roi.name].meanLum,
          ratio: result[roi.name].meanLum
        }
      }
    }
    const peripheryL = scan(0.06, 0.62, 0.24, 0.88, isOrange)
    const peripheryR = scan(0.76, 0.62, 0.94, 0.88, isOrange)
    result.peripheryOrangeRatio = +Math.max(peripheryL.ratio, peripheryR.ratio).toFixed(4)
    return result
  }, { b64, rois })
  await browser.close()
  return out
}

async function main() {
  const mobileIdle = await analyzeFile(path.join(__dirname, 'mobile-step-01-idle-webgl.png'), [
    { name: 'floorIdle', x0: 0.1, y0: 0.72, x1: 0.9, y1: 0.92, test: 'meanLum' }
  ])
  const mobilePeak = await analyzeFile(path.join(__dirname, 'mobile-sinceDet-2p50-step-05-webgl.png'), [
    { name: 'smokeColumn', x0: 0.22, y0: 0.18, x1: 0.78, y1: 0.62, test: 'isGreySmoke' }
  ])
  const desktopHold = await analyzeFile(path.join(__dirname, 'desktop-sinceDet-2p50-step-05-webgl.png'), [
    { name: 'smokeColumn', x0: 0.32, y0: 0.22, x1: 0.68, y1: 0.62, test: 'isGreySmoke' }
  ])

  const out = {
    mobile: {
      idleFloorLum: mobileIdle.floorIdle.meanLum,
      smokeColumnRead: mobilePeak.smokeColumn.ratio,
      peripheryOrangeRatio: mobilePeak.peripheryOrangeRatio
    },
    desktopHold: {
      smokeColumnRead: desktopHold.smokeColumn.ratio,
      peripheryOrangeRatio: desktopHold.peripheryOrangeRatio
    }
  }

  writeFileSync(path.join(__dirname, 'probe-mobile.json'), JSON.stringify(out, null, 2))
  console.log(JSON.stringify(out, null, 2))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
