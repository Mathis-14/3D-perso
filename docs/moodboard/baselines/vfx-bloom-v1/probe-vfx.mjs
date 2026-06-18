/**
 * vfx-bloom-v1 — step-05/06 VFX probes from PNG captures.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const STEP05 = path.join(__dirname, 'sinceDet-2p50-step-05-webgl.png')
const STEP06 = path.join(__dirname, 'sinceDet-3p50-step-06-webgl.png')

async function analyze(b64, rois) {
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

    function isOrange(r, g, b) {
      return r > 140 && g > 60 && g < 210 && b < 130 && r > g * 1.12
    }
    function isSmoke(r, g, b) {
      const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
      return lum > 0.22 && lum < 0.72 && b > r * 0.85 && g > r * 0.75
    }
    function isPaper(r, g, b) {
      const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
      return lum > 0.58 && lum < 0.95 && Math.abs(r - g) < 35 && Math.abs(g - b) < 45
    }
    const tests = { isOrange, isSmoke, isPaper }

    function scanRoi(x0f, y0f, x1f, y1f, test) {
      const x0 = Math.floor(w * x0f)
      const y0 = Math.floor(h * y0f)
      const x1 = Math.floor(w * x1f)
      const y1 = Math.floor(h * y1f)
      let hits = 0
      let white = 0
      let total = 0
      for (let y = y0; y < y1; y += 2) {
        for (let x = x0; x < x1; x += 2) {
          const i = (y * w + x) * 4
          const r = buf[i]
          const g = buf[i + 1]
          const b = buf[i + 2]
          const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
          total += 1
          if (lum > 0.85) white += 1
          if (test(r, g, b)) hits += 1
        }
      }
      return {
        hits,
        ratio: +(hits / Math.max(1, total)).toFixed(4),
        columnWhiteRatio: +(white / Math.max(1, total)).toFixed(4)
      }
    }

    function isGreySmoke(r, g, b) {
      const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
      return lum > 0.15 && lum < 0.62 && Math.max(r, g, b) - Math.min(r, g, b) < 55
    }
    tests.isGreySmoke = isGreySmoke

    const result = {}
    for (const roi of rois) {
      result[roi.name] = scanRoi(roi.x0, roi.y0, roi.x1, roi.y1, tests[roi.test])
    }
    result.peripheryOrange = scanRoi(0.08, 0.62, 0.22, 0.88, tests.isOrange)
    result.peripheryOrangeR = scanRoi(0.78, 0.62, 0.92, 0.88, tests.isOrange)
    return result
  }, { b64, rois })
  await browser.close()
  return out
}

async function main() {
  const b64_05 = readFileSync(STEP05).toString('base64')
  const b64_06 = readFileSync(STEP06).toString('base64')

  const step05 = await analyze(b64_05, [
    { name: 'columnSmoke', x0: 0.38, y0: 0.18, x1: 0.62, y1: 0.62, test: 'isGreySmoke' },
    { name: 'floorOrange', x0: 0.08, y0: 0.62, x1: 0.92, y1: 0.88, test: 'isOrange' }
  ])

  const step06 = await analyze(b64_06, [
    { name: 'papers', x0: 0.18, y0: 0.12, x1: 0.82, y1: 0.72, test: 'isPaper' }
  ])

  const peripheryOrange = Math.max(
    step05.peripheryOrange?.ratio ?? 0,
    step05.peripheryOrangeR?.ratio ?? 0
  )

  const out = {
    step05: {
      columnWhiteRatio: step05.columnSmoke.columnWhiteRatio,
      smokeColumnRead: step05.columnSmoke.ratio,
      orangeFloorRatio: step05.floorOrange.ratio,
      orangeHits: step05.floorOrange.hits,
      peripheryOrangeRatio: +peripheryOrange.toFixed(4)
    },
    step06: {
      paperRatio: step06.papers.ratio,
      paperHits: step06.papers.hits
    }
  }

  writeFileSync(path.join(__dirname, 'probe-vfx.json'), JSON.stringify(out, null, 2))
  console.log(JSON.stringify(out, null, 2))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
