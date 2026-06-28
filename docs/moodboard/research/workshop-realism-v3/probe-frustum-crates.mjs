/**
 * VOID idle frustum diagnostic for workshop crates.
 * Usage: node docs/moodboard/research/workshop-realism-v3/probe-frustum-crates.mjs
 */
import { PerspectiveCamera, Vector3 } from 'three'

const VOID = { pos: [0, 1.0, 7.2], look: [0, 0.4, 0], vfov: 36, near: 0.1, far: 200 }
const FLOOR_SURFACE_Y = -0.84
const CRATE_HEIGHT = 0.5

const FULL_ASPECT_NARROW = 1.6
const FULL_ASPECT_WIDE = 2560 / 1080

const FULL_HERO_TEMPLATE = [
  { id: 'H0', xNarrow: -2.0, xWide: -4.05, z: 2.02, sx: 1.58, sy: 1.38, sz: 1.18, rotY: 0.3, yOffset: 0 },
  { id: 'H1', xNarrow: -1.85, xWide: -3.72, z: 2.08, sx: 1.38, sy: 1.18, sz: 1.06, rotY: 0.58, yOffset: 0 },
  { id: 'H2', xNarrow: 2.0, xWide: 4.08, z: 1.98, sx: 1.62, sy: 1.48, sz: 1.2, rotY: -0.24, yOffset: 0 },
  { id: 'H3', xNarrow: 1.85, xWide: 3.78, z: 2.05, sx: 1.4, sy: 1.25, sz: 1.08, rotY: -0.5, yOffset: 0 },
  { id: 'H4', xNarrow: 1.95, xWide: 4.02, z: 2.12, sx: 1.22, sy: 1.05, sz: 0.95, rotY: -0.12, yOffset: 0.38 }
]

const FULL_CRATE_LAYOUT = [
  { x: -3.2, z: 3.6, scale: 1.42, rotY: 0.4 },
  { x: 3.4, z: 3.7, scale: 1.4, rotY: -0.48 },
  { x: -4.9, z: 3.85, scale: 1.1, rotY: 0.8 },
  { x: 4.9, z: 3.85, scale: 0.85, rotY: -0.6 },
  { x: -3.8, z: 3.9, scale: 1.41, rotY: 0.62 },
  { x: 3.6, z: 3.8, scale: 1.42, rotY: -0.35 },
  { x: -4.0, z: 4.1, scale: 1.3, rotY: 0.55 },
  { x: 4.0, z: 4.0, scale: 1.32, rotY: -0.45 },
  { x: -3.2, z: 7.0, scale: 1.15, rotY: 1.1 },
  { x: 3.2, z: 7.0, scale: 0.9, rotY: -1.0 },
  { x: -5.0, z: 6.4, scale: 0.8, rotY: 0.15 },
  { x: 5.0, z: 6.4, scale: 1.05, rotY: -0.2 }
]

const LITE_PHONE_HEROES = [
  { id: 'L0', x: -0.48, z: 1.12, scale: 1.05, rotY: 0.22 },
  { id: 'L1', x: 0.48, z: 1.12, scale: 1.04, rotY: -0.2 }
]

const LITE_TABLET_HEROES = [
  { id: 'T0', x: -2.0, z: 1.18, scale: 1.08, rotY: 0.25 },
  { id: 'T1', x: 2.0, z: 1.18, scale: 1.08, rotY: -0.35 }
]

const VIEWPORTS = [
  { name: '1440x900', w: 1440, h: 900, tier: 'full' },
  { name: '2560x1080', w: 2560, h: 1080, tier: 'full' },
  { name: '1920x1080', w: 1920, h: 1080, tier: 'full' },
  { name: '375x812', w: 375, h: 812, tier: 'lite-phone' },
  { name: '768x1024', w: 768, h: 1024, tier: 'lite-tablet' }
]

function aspectLerpT(aspect) {
  return Math.max(0, Math.min(1, (aspect - FULL_ASPECT_NARROW) / (FULL_ASPECT_WIDE - FULL_ASPECT_NARROW)))
}

function lerpByAspect(narrow, wide, aspect) {
  return narrow + (wide - narrow) * aspectLerpT(aspect)
}

function resolveFullHeroes(aspect) {
  return FULL_HERO_TEMPLATE.map((t) => ({
    ...t,
    x: lerpByAspect(t.xNarrow, t.xWide, aspect)
  }))
}

function hfovDeg(vfov, aspect) {
  const v = (vfov * Math.PI) / 180
  return ((2 * Math.atan(Math.tan(v / 2) * aspect)) * 180) / Math.PI
}

function makeCamera(w, h) {
  const cam = new PerspectiveCamera(VOID.vfov, w / h, VOID.near, VOID.far)
  cam.position.set(...VOID.pos)
  cam.lookAt(new Vector3(...VOID.look))
  cam.updateMatrixWorld(true)
  cam.updateProjectionMatrix()
  return cam
}

function aabbCorners(cx, cy, cz, hw, hh, hd, rotY) {
  const corners = []
  for (const sx of [-1, 1])
    for (const sy of [-1, 1])
      for (const sz of [-1, 1]) {
        const lx = sx * hw
        const ly = sy * hh
        const lz = sz * hd
        const cos = Math.cos(rotY)
        const sin = Math.sin(rotY)
        const wx = lx * cos - lz * sin + cx
        const wz = lx * sin + lz * cos + cz
        corners.push(new Vector3(wx, cy + ly, wz))
      }
  return corners
}

function projectBox(cam, corners) {
  const ndcs = corners.map((p) => p.clone().project(cam))
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  for (const n of ndcs) {
    minX = Math.min(minX, n.x)
    maxX = Math.max(maxX, n.x)
    minY = Math.min(minY, n.y)
    maxY = Math.max(maxY, n.y)
  }
  const visible = !(maxX < -1 || minX > 1 || maxY < -1 || minY > 1)
  const maxAbsNdcX = Math.max(Math.abs(minX), Math.abs(maxX))
  const cornerBand = (side) => {
    const inLower = minY < 0.2 && maxY > -0.95
    const inSide = side === 'L' ? maxX < -0.15 : minX > 0.15
    return visible && inLower && inSide
  }
  return { visible, minX, maxX, minY, maxY, maxAbsNdcX, cornerL: cornerBand('L'), cornerR: cornerBand('R') }
}

function depthDims(scale) {
  const sy = scale * 0.95
  return { hw: 0.3 * scale, hh: (CRATE_HEIGHT * sy) / 2, hd: 0.3 * scale }
}

function heroDims(proxy) {
  const w = 0.6 * (proxy.sx ?? proxy.scale)
  const h = CRATE_HEIGHT * (proxy.sy ?? proxy.scale * 0.95)
  const d = 0.6 * (proxy.sz ?? proxy.scale)
  const cy = FLOOR_SURFACE_Y + (proxy.yOffset ?? 0) + h / 2
  return { hw: w / 2, hh: h / 2, hd: d / 2, cy }
}

console.log('=== RESOLVED HERO COORDS ===')
for (const vp of VIEWPORTS) {
  const aspect = vp.w / vp.h
  let heroes
  if (vp.tier === 'lite-phone') heroes = LITE_PHONE_HEROES
  else if (vp.tier === 'lite-tablet') heroes = LITE_TABLET_HEROES
  else heroes = resolveFullHeroes(aspect)
  console.log(
    JSON.stringify({
      viewport: vp.name,
      aspect: +aspect.toFixed(3),
      heroes: heroes.map((h) => ({ id: h.id, x: +h.x.toFixed(3), z: h.z }))
    })
  )
}

console.log('\n=== VOID FRUSTUM MATH (idle) ===')
for (const vp of VIEWPORTS) {
  const cam = makeCamera(vp.w, vp.h)
  const aspect = vp.w / vp.h
  console.log(
    JSON.stringify({
      viewport: vp.name,
      aspect: +aspect.toFixed(3),
      vFOV: VOID.vfov,
      hFOV: +hfovDeg(VOID.vfov, aspect).toFixed(2)
    })
  )
}

console.log('\n=== HERO FRUSTUM GATE (max |ndcX| ≤ 0.98) ===')
let allPass = true
for (const vp of VIEWPORTS) {
  const cam = makeCamera(vp.w, vp.h)
  const aspect = vp.w / vp.h
  let heroes
  if (vp.tier === 'lite-phone') heroes = LITE_PHONE_HEROES
  else if (vp.tier === 'lite-tablet') heroes = LITE_TABLET_HEROES
  else heroes = resolveFullHeroes(aspect)

  const results = []
  let vpPass = true
  for (const h of heroes) {
    const dims = heroDims(h)
    const corners = aabbCorners(h.x, dims.cy, h.z, dims.hw, dims.hh, dims.hd, h.rotY)
    const p = projectBox(cam, corners)
    const pass = p.visible && p.maxAbsNdcX <= 0.98
    if (!pass) vpPass = false
    results.push({
      id: h.id,
      x: +h.x.toFixed(3),
      z: h.z,
      visible: p.visible,
      maxAbsNdcX: +p.maxAbsNdcX.toFixed(3),
      pass
    })
  }
  if (!vpPass) allPass = false
  console.log(JSON.stringify({ viewport: vp.name, pass: vpPass, heroes: results }))
}

console.log(`\n=== OVERALL HERO GATE: ${allPass ? 'PASS' : 'FAIL'} ===`)

const camStd = makeCamera(1440, 900)
const camUW = makeCamera(2560, 1080)
const heroes1440 = resolveFullHeroes(1440 / 900)
const heroes2560 = resolveFullHeroes(2560 / 1080)

console.log('\n=== LOWER-CORNER ROI @ 1440x900 vs 2560x1080 ===')
for (const [label, cam, heroes] of [
  ['1440x900', camStd, heroes1440],
  ['2560x1080', camUW, heroes2560]
]) {
  for (const roi of [
    { name: 'LL', xMin: -1, xMax: -0.55, yMin: -1, yMax: -0.15 },
    { name: 'LR', xMin: 0.55, xMax: 1, yMin: -1, yMax: -0.15 }
  ]) {
    const hits = []
    for (const h of heroes) {
      const dims = heroDims(h)
      const corners = aabbCorners(h.x, dims.cy, h.z, dims.hw, dims.hh, dims.hd, h.rotY)
      const p = projectBox(cam, corners)
      if (!p.visible) continue
      const ox = Math.max(0, Math.min(roi.xMax, p.maxX) - Math.max(roi.xMin, p.minX))
      const oy = Math.max(0, Math.min(roi.yMax, p.maxY) - Math.max(roi.yMin, p.minY))
      if (ox > 0 && oy > 0) hits.push(`${h.id}`)
    }
    console.log(`${label} ${roi.name}: ${hits.length ? hits.join(', ') : 'EMPTY GUTTER'}`)
  }
}
