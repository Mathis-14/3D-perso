/**
 * Generates tileable workshop PBR maps (PNG).
 * Usage: node scripts/generate-workshop-surface-maps.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.resolve(__dirname, '../public/textures/workshop')
const SIZE = 512

async function main() {
  await mkdir(OUT, { recursive: true })
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()
  const maps = await page.evaluate(({ size }) => {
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
    function fbm(x, y, oct = 4) {
      let v = 0
      let a = 0.5
      for (let i = 0; i < oct; i += 1) {
        v += a * noise(x, y)
        x *= 2
        y *= 2
        a *= 0.5
      }
      return v
    }

    function buildSet(SIZE, heightFn, aoFn, albedoFn) {
      const heights = new Float32Array(SIZE * SIZE)
      for (let y = 0; y < SIZE; y += 1) {
        for (let x = 0; x < SIZE; x += 1) {
          const u = x / SIZE
          const v = y / SIZE
          heights[y * SIZE + x] = heightFn(u, v)
        }
      }
      const mk = () => {
        const c = document.createElement('canvas')
        c.width = SIZE
        c.height = SIZE
        return { c, ctx: c.getContext('2d'), img: null }
      }
      const normal = mk()
      normal.img = normal.ctx.createImageData(SIZE, SIZE)
      const ao = mk()
      ao.img = ao.ctx.createImageData(SIZE, SIZE)
      const albedo = mk()
      albedo.img = albedo.ctx.createImageData(SIZE, SIZE)
      const strength = 2.2 / SIZE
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
          const av = Math.round(Math.min(1, Math.max(0, aoFn(u, v, h))) * 255)
          ao.img.data[ni] = av
          ao.img.data[ni + 1] = av
          ao.img.data[ni + 2] = av
          ao.img.data[ni + 3] = 255
          const [r, g, b] = albedoFn(u, v)
          albedo.img.data[ni] = r
          albedo.img.data[ni + 1] = g
          albedo.img.data[ni + 2] = b
          albedo.img.data[ni + 3] = 255
        }
      }
      for (const layer of [normal, ao, albedo]) {
        layer.ctx.putImageData(layer.img, 0, 0)
      }
      return {
        normal: normal.c.toDataURL('image/png').split(',')[1],
        ao: ao.c.toDataURL('image/png').split(',')[1],
        albedo: albedo.c.toDataURL('image/png').split(',')[1]
      }
    }

    const woodHeight = (u, v) => Math.sin(v * Math.PI * 48 + fbm(u * 4, v * 4) * 2) * 0.35 + fbm(u * 8, v * 8) * 0.2
    const woodAlbedo = (u, v) => {
      const grain = Math.sin(v * Math.PI * 36 + fbm(u * 3, v * 3)) * 0.5 + 0.5
      return [
        Math.round(58 + grain * 28),
        Math.round(46 + grain * 20),
        Math.round(36 + grain * 14)
      ]
    }
    const woodAo = (u, v, h) => 0.72 + h * 0.15 + fbm(u * 12, v * 12) * 0.12

    const stoneHeight = (u, v) => fbm(u * 6, v * 6) * 0.28 + fbm(u * 18, v * 18) * 0.1
    const stoneAlbedo = (u, v) => {
      const g = Math.round(42 + fbm(u * 8, v * 8) * 22)
      return [g, Math.round(g * 0.96), Math.round(g * 0.9)]
    }
    const stoneAo = (u, v, h) => 0.68 + h * 0.2

    return {
      wood: buildSet(size, woodHeight, woodAo, woodAlbedo),
      stone: buildSet(size, stoneHeight, stoneAo, stoneAlbedo)
    }
  }, { size: SIZE })

  const nameMap = { wood: 'wood-grain', stone: 'stone-slab' }
  for (const [name, set] of Object.entries(maps)) {
    const prefix = nameMap[name] ?? name
    for (const kind of ['normal', 'ao', 'albedo']) {
      const buf = Buffer.from(set[kind], 'base64')
      const file = `${prefix}-${kind === 'albedo' ? 'albedo' : kind}.png`
      await writeFile(path.join(OUT, file), buf)
      console.log('wrote', file)
    }
  }
  await browser.close()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
