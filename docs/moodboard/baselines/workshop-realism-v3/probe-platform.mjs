/**
 * workshop-realism-v3 — platform lip contrast probe
 */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PNG = path.join(__dirname, 'click00-step-01-webgl.png')
const PLATFORM_RADIUS_PX = 72

async function main() {
  let data
  try {
    data = readFileSync(PNG)
  } catch {
    console.warn('No capture PNG — run capture-step01.mjs first')
    writeFileSync(
      path.join(__dirname, 'probe-platform.json'),
      JSON.stringify({ delta: null, note: 'capture pending' }, null, 2)
    )
    return
  }

  const b64 = data.toString('base64')
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()
  const out = await page.evaluate(
    async ({ b64, radiusPx }) => {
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
      const cx = Math.floor(w * 0.5)
      const cy = Math.floor(h * 0.62)

      function lumAt(x, y) {
        const xi = Math.floor(x)
        const yi = Math.floor(y)
        if (xi < 0 || yi < 0 || xi >= w || yi >= h) return null
        const i = (yi * w + xi) * 4
        return (0.2126 * buf[i] + 0.7152 * buf[i + 1] + 0.0722 * buf[i + 2]) / 255
      }

      const inner = []
      const outer = []
      for (let a = 0; a < 360; a += 4) {
        const rad = (a * Math.PI) / 180
        const ri = radiusPx * 0.55
        const ro = radiusPx * 1.15
        const li = lumAt(cx + Math.cos(rad) * ri, cy + Math.sin(rad) * ri * 0.55)
        const lo = lumAt(cx + Math.cos(rad) * ro, cy + Math.sin(rad) * ro * 0.55)
        if (li != null) inner.push(li)
        if (lo != null) outer.push(lo)
      }
      const mean = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length
      const innerMean = mean(inner)
      const outerMean = mean(outer)
      return {
        innerMean: +innerMean.toFixed(4),
        outerMean: +outerMean.toFixed(4),
        delta: +Math.abs(innerMean - outerMean).toFixed(4),
        scanCenter: { x: cx, y: cy }
      }
    },
    { b64, radiusPx: PLATFORM_RADIUS_PX }
  )

  writeFileSync(path.join(__dirname, 'probe-platform.json'), JSON.stringify(out, null, 2))
  console.log(JSON.stringify(out, null, 2))
  await browser.close()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
