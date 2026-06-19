/**
 * Generates tileable coil PBR maps (PNG).
 * Usage: node scripts/generate-coil-surface-maps.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.resolve(__dirname, '../public/textures/coil')

const HERO_SIZE = 1024
const PERIPH_SIZE = 512

async function main() {
  await mkdir(OUT, { recursive: true })
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()
  const maps = await page.evaluate(({ heroSize, periphSize }) => {
    function hash(x, y) {
      return (Math.sin(x * 127.1 + y * 311.7) * 43758.5453) % 1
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

    function heightWood(u, v) {
      return Math.sin(v * Math.PI * 32) * 0.4 + fbm(u * 4, v * 4) * 0.15
    }

    function heightIron(u, v) {
      return fbm(u * 10, v * 10) * 0.28 + fbm(u * 28, v * 28) * 0.1
    }

    function buildPbrSet(SIZE, heightFn, aoFn, albedoFn, roughnessFn) {
      const heights = new Float32Array(SIZE * SIZE)
      for (let y = 0; y < SIZE; y += 1) {
        for (let x = 0; x < SIZE; x += 1) {
          const u = x / SIZE
          const v = y / SIZE
          heights[y * SIZE + x] = heightFn(u, v)
        }
      }

      const mkCanvas = () => {
        const c = document.createElement('canvas')
        c.width = SIZE
        c.height = SIZE
        return { c, ctx: c.getContext('2d'), img: null }
      }

      const normal = mkCanvas()
      normal.img = normal.ctx.createImageData(SIZE, SIZE)
      const ao = mkCanvas()
      ao.img = ao.ctx.createImageData(SIZE, SIZE)
      const albedo = mkCanvas()
      albedo.img = albedo.ctx.createImageData(SIZE, SIZE)
      const roughness = mkCanvas()
      roughness.img = roughness.ctx.createImageData(SIZE, SIZE)

      const strength = 2.4 / SIZE
      for (let y = 0; y < SIZE; y += 1) {
        for (let x = 0; x < SIZE; x += 1) {
          const u = x / SIZE
          const v = y / SIZE
          const xl = heights[y * SIZE + ((x - 1 + SIZE) % SIZE)]
          const xr = heights[y * SIZE + ((x + 1) % SIZE)]
          const yd = heights[((y - 1 + SIZE) % SIZE) * SIZE + x]
          const yu = heights[((y + 1) % SIZE) * SIZE + x]
          const dx = (xr - xl) * strength
          const dy = (yu - yd) * strength
          const len = Math.hypot(dx, dy, 1)
          const ni = (y * SIZE + x) * 4
          normal.img.data[ni] = Math.round((dx / len * 0.5 + 0.5) * 255)
          normal.img.data[ni + 1] = Math.round((dy / len * 0.5 + 0.5) * 255)
          normal.img.data[ni + 2] = Math.round((1 / len * 0.5 + 0.5) * 255)
          normal.img.data[ni + 3] = 255

          const h = heights[y * SIZE + x]
          const aoVal = aoFn(u, v, h)
          const av = Math.round(Math.min(1, Math.max(0, aoVal)) * 255)
          ao.img.data[ni] = av
          ao.img.data[ni + 1] = av
          ao.img.data[ni + 2] = av
          ao.img.data[ni + 3] = 255

          const [r, g, b] = albedoFn(u, v, h)
          albedo.img.data[ni] = r
          albedo.img.data[ni + 1] = g
          albedo.img.data[ni + 2] = b
          albedo.img.data[ni + 3] = 255

          const rv = Math.round(Math.min(1, Math.max(0, roughnessFn(u, v, h))) * 255)
          roughness.img.data[ni] = rv
          roughness.img.data[ni + 1] = rv
          roughness.img.data[ni + 2] = rv
          roughness.img.data[ni + 3] = 255
        }
      }

      for (const layer of [normal, ao, albedo, roughness]) {
        layer.ctx.putImageData(layer.img, 0, 0)
      }

      return {
        normal: normal.c.toDataURL('image/png').split(',')[1],
        ao: ao.c.toDataURL('image/png').split(',')[1],
        albedo: albedo.c.toDataURL('image/png').split(',')[1],
        roughness: roughness.c.toDataURL('image/png').split(',')[1]
      }
    }

    // new_gen step-01: weathered brass torus (#917a58 family), polished copper bands
    const brassAlbedo = (u, v, h) => {
      const patina = fbm(u * 8, v * 8) * 0.1
      const r = Math.round(145 + patina * 28 - h * 8)
      const g = Math.round(122 + patina * 22 - h * 6)
      const b = Math.round(88 + patina * 14 - h * 4)
      return [Math.min(255, r), Math.min(255, g), Math.min(255, b)]
    }
    const brassRough = (u, v) => 0.34 + fbm(u * 6, v * 6) * 0.2 + Math.abs(Math.sin(v * Math.PI * 24)) * 0.08

    const copperAlbedo = (u, v) => {
      const t = 0.5 + Math.sin(v * Math.PI * 14) * 0.08
      return [
        Math.round(200 + t * 36 + fbm(u * 10, v * 10) * 18),
        Math.round(136 + t * 28 + fbm(u * 12, v * 12) * 14),
        Math.round(72 + t * 20)
      ]
    }
    const copperRough = (u, v) => 0.16 + Math.abs(Math.sin(v * Math.PI * 14)) * 0.1 + fbm(u * 8, v * 8) * 0.08

    const steelAlbedo = (u, v) => {
      const g = Math.round(58 + fbm(u * 6, v * 6) * 16)
      return [g, Math.round(g * 0.92), Math.round(g * 0.82)]
    }
    const steelRough = (u, v) => 0.52 + fbm(u * 8, v * 8) * 0.16

    const woodAlbedo = (u, v) => {
      const grain = Math.sin(v * Math.PI * 28 + fbm(u * 3, v * 3)) * 0.5 + 0.5
      return [
        Math.round(44 + grain * 36),
        Math.round(36 + grain * 24),
        Math.round(28 + grain * 16)
      ]
    }
    const woodRough = (u, v) => 0.72 + fbm(u * 5, v * 5) * 0.18

    const ironAlbedo = (u, v) => {
      const g = Math.round(42 + fbm(u * 8, v * 8) * 22)
      return [g, g, Math.round(g * 1.05)]
    }
    const ironRough = (u, v) => 0.58 + fbm(u * 10, v * 10) * 0.22

    return {
      'torus-brass': buildPbrSet(
        heroSize,
        heightBrass,
        (u, v, h) => 0.72 + h * 0.08 + fbm(u * 4, v * 4) * 0.12,
        brassAlbedo,
        brassRough
      ),
      'copper-band': buildPbrSet(
        heroSize,
        heightCopper,
        (u, v, h) => {
          const crevice = 1 - Math.abs(Math.sin(v * Math.PI * 14)) * 0.35
          return crevice * (0.78 + h * 0.06)
        },
        copperAlbedo,
        copperRough
      ),
      'steel-cage': buildPbrSet(
        periphSize,
        heightSteel,
        (u, v) => 0.82 + fbm(u * 6, v * 6) * 0.14,
        steelAlbedo,
        steelRough
      ),
      'pedestal-wood': buildPbrSet(
        periphSize,
        heightWood,
        (u, v) => 0.88 + fbm(u * 4, v * 4) * 0.1,
        woodAlbedo,
        woodRough
      ),
      'pedestal-iron': buildPbrSet(
        periphSize,
        heightIron,
        (u, v) => 0.8 + fbm(u * 6, v * 6) * 0.15,
        ironAlbedo,
        ironRough
      )
    }
  }, { heroSize: HERO_SIZE, periphSize: PERIPH_SIZE })

  for (const [slug, data] of Object.entries(maps)) {
    for (const kind of ['normal', 'ao', 'albedo', 'roughness']) {
      if (data[kind]) {
        await writeFile(path.join(OUT, `${slug}-${kind}.png`), Buffer.from(data[kind], 'base64'))
        console.log('wrote', `${slug}-${kind}.png`)
      }
    }
  }

  await browser.close()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
