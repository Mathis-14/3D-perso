/**
 * Generates tileable coil surface normal + AO maps (512² PNG).
 * Usage: node scripts/generate-coil-surface-maps.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.resolve(__dirname, '../public/textures/coil')

async function main() {
  await mkdir(OUT, { recursive: true })
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()
  const maps = await page.evaluate(() => {
    const SIZE = 512

    function hash(x, y) {
      return Math.sin(x * 127.1 + y * 311.7) * 43758.5453 % 1
    }

    function noise(x, y) {
      const ix = Math.floor(x)
      const iy = Math.floor(y)
      const fx = x - ix
      const fy = y - iy
      const a = hash(ix, iy)
      const b = hash(ix + 1, iy)
      const c = hash(ix, iy + 1)
      const d = hash(ix + 1, iy + 1)
      const ux = fx * fx * (3 - 2 * fx)
      const uy = fy * fy * (3 - 2 * fy)
      return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy
    }

    function fbm(x, y, octaves = 4) {
      let v = 0
      let amp = 0.5
      let freq = 1
      for (let i = 0; i < octaves; i += 1) {
        v += amp * noise(x * freq, y * freq)
        amp *= 0.5
        freq *= 2.1
      }
      return v
    }

    function heightBrass(u, v) {
      const brush = Math.sin(v * Math.PI * 48 + fbm(u * 6, v * 6) * 2) * 0.35
      const macro = fbm(u * 3, v * 3) * 0.25
      return brush + macro
    }

    function heightCopper(u, v) {
      const band = Math.sin(v * Math.PI * 14) * 0.55
      const scratch = fbm(u * 12, v * 12) * 0.18
      return band + scratch
    }

    function heightSteel(u, v) {
      return fbm(u * 8, v * 8) * 0.35 + fbm(u * 24, v * 24) * 0.12
    }

    function buildMaps(heightFn, aoFn) {
      const heights = new Float32Array(SIZE * SIZE)
      for (let y = 0; y < SIZE; y += 1) {
        for (let x = 0; x < SIZE; x += 1) {
          const u = x / SIZE
          const v = y / SIZE
          heights[y * SIZE + x] = heightFn(u, v)
        }
      }

      const normalCanvas = document.createElement('canvas')
      normalCanvas.width = SIZE
      normalCanvas.height = SIZE
      const nctx = normalCanvas.getContext('2d')
      const nimg = nctx.createImageData(SIZE, SIZE)

      const aoCanvas = document.createElement('canvas')
      aoCanvas.width = SIZE
      aoCanvas.height = SIZE
      const actx = aoCanvas.getContext('2d')
      const aimg = actx.createImageData(SIZE, SIZE)

      const strength = 2.4 / SIZE
      for (let y = 0; y < SIZE; y += 1) {
        for (let x = 0; x < SIZE; x += 1) {
          const xl = heights[y * SIZE + ((x - 1 + SIZE) % SIZE)]
          const xr = heights[y * SIZE + ((x + 1) % SIZE)]
          const yd = heights[((y - 1 + SIZE) % SIZE) * SIZE + x]
          const yu = heights[((y + 1) % SIZE) * SIZE + x]
          const dx = (xr - xl) * strength
          const dy = (yu - yd) * strength
          const dz = 1
          const len = Math.hypot(dx, dy, dz)
          const nx = dx / len
          const ny = dy / len
          const nz = dz / len
          const ni = (y * SIZE + x) * 4
          nimg.data[ni] = Math.round((nx * 0.5 + 0.5) * 255)
          nimg.data[ni + 1] = Math.round((ny * 0.5 + 0.5) * 255)
          nimg.data[ni + 2] = Math.round((nz * 0.5 + 0.5) * 255)
          nimg.data[ni + 3] = 255

          const u = x / SIZE
          const v = y / SIZE
          const ao = aoFn(u, v, heights[y * SIZE + x])
          const ai = ni
          const av = Math.round(Math.min(1, Math.max(0, ao)) * 255)
          aimg.data[ai] = av
          aimg.data[ai + 1] = av
          aimg.data[ai + 2] = av
          aimg.data[ai + 3] = 255
        }
      }

      nctx.putImageData(nimg, 0, 0)
      actx.putImageData(aimg, 0, 0)

      return {
        normal: normalCanvas.toDataURL('image/png').split(',')[1],
        ao: aoCanvas.toDataURL('image/png').split(',')[1]
      }
    }

    return {
      'torus-brass': buildMaps(heightBrass, (u, v, h) => 0.72 + h * 0.08 + fbm(u * 4, v * 4) * 0.12),
      'copper-band': buildMaps(heightCopper, (u, v, h) => {
        const crevice = 1 - Math.abs(Math.sin(v * Math.PI * 14)) * 0.35
        return crevice * (0.78 + h * 0.06)
      }),
      'steel-cage': buildMaps(heightSteel, (u, v) => 0.82 + fbm(u * 6, v * 6) * 0.14)
    }
  })

  for (const [slug, data] of Object.entries(maps)) {
    await writeFile(path.join(OUT, `${slug}-normal.png`), Buffer.from(data.normal, 'base64'))
    await writeFile(path.join(OUT, `${slug}-ao.png`), Buffer.from(data.ao, 'base64'))
    console.log('wrote', slug)
  }

  await browser.close()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
