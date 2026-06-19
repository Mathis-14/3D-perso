/**
 * smoke-shell-v1 — smoke column + periphery orange probe.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const STEP05 = path.join(__dirname, 'sinceDet-2p50-step-05-webgl.png')

async function analyze(b64) {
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

    function scan(x0f, y0f, x1f, y1f, test) {
      const x0 = Math.floor(w * x0f)
      const y0 = Math.floor(h * y0f)
      const x1 = Math.floor(w * x1f)
      const y1 = Math.floor(h * y1f)
      let hits = 0
      let total = 0
      for (let y = y0; y < y1; y += 2) {
        for (let x = x0; x < x1; x += 2) {
          const i = (y * w + x) * 4
          const r = buf[i]
          const g = buf[i + 1]
          const b = buf[i + 2]
          total += 1
          if (test(r, g, b)) hits += 1
        }
      }
      return { hits, ratio: +(hits / Math.max(1, total)).toFixed(4) }
    }

    const isGreySmoke = (r, g, b) => {
      const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
      return lum > 0.12 && lum < 0.68 && Math.max(r, g, b) - Math.min(r, g, b) < 60
    }
    const isOrange = (r, g, b) => r > 140 && g > 60 && g < 210 && b < 130 && r > g * 1.12

    const columnSmoke = scan(0.32, 0.22, 0.68, 0.62, isGreySmoke)
    const peripheryL = scan(0.08, 0.62, 0.22, 0.88, isOrange)
    const peripheryR = scan(0.78, 0.62, 0.92, 0.88, isOrange)
    return {
      smokeColumnRead: columnSmoke.ratio,
      peripheryOrangeRatio: +Math.max(peripheryL.ratio, peripheryR.ratio).toFixed(4)
    }
  }, b64)
  await browser.close()
  return out
}

async function main() {
  const b64 = readFileSync(STEP05).toString('base64')
  const out = await analyze(b64)
  writeFileSync(path.join(__dirname, 'probe-smoke.json'), JSON.stringify(out, null, 2))
  console.log(JSON.stringify(out, null, 2))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
