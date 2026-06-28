/**
 * S5 ref comparison composite — capture vs new_gen refs side-by-side.
 */
import { chromium } from 'playwright'
import { mkdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.join(__dirname, 'screenshots', 'desktop')
const CAPTURE = path.join(OUT, 'capture-explosion-end-sinceDet-3p50-webgl.png')
const REF5 = path.resolve(__dirname, '../../../../../../public/new_gen/generated-image-5.jpg')
const REF6 = path.resolve(__dirname, '../../../../../../public/new_gen/generated-image-6.jpg')

async function toDataUrl(filePath) {
  const buf = await readFile(filePath)
  const ext = path.extname(filePath).toLowerCase()
  const mime = ext === '.png' ? 'image/png' : 'image/jpeg'
  return `data:${mime};base64,${buf.toString('base64')}`
}

async function main() {
  await mkdir(OUT, { recursive: true })
  const [captureUrl, ref5Url, ref6Url] = await Promise.all([
    toDataUrl(CAPTURE),
    toDataUrl(REF5),
    toDataUrl(REF6),
  ])

  const html = `<!DOCTYPE html>
<html><head><style>
  * { margin: 0; box-sizing: border-box; }
  body { background: #111; display: flex; gap: 8px; padding: 8px; }
  figure { flex: 1; position: relative; }
  img { width: 100%; height: auto; display: block; border: 1px solid #333; }
  figcaption {
    position: absolute; top: 8px; left: 8px;
    font: 12px/1.2 system-ui, sans-serif; color: #ccc;
    background: rgba(0,0,0,0.55); padding: 4px 8px; border-radius: 4px;
  }
</style></head><body>
  <figure><figcaption>capture 3.5s</figcaption><img src="${captureUrl}" alt="capture"></figure>
  <figure><figcaption>ref-5 step-05</figcaption><img src="${ref5Url}" alt="ref-5"></figure>
  <figure><figcaption>ref-6 step-06</figcaption><img src="${ref6Url}" alt="ref-6"></figure>
</body></html>`

  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({ viewport: { width: 1440, height: 520 } })
  try {
    await page.setContent(html, { waitUntil: 'load' })
    const outFile = path.join(OUT, 'S5-ref-compare.png')
    await page.screenshot({ path: outFile, fullPage: true })
    console.log('saved', outFile)
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
