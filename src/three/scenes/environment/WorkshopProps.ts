import {
  BoxGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  TubeGeometry,
  Vector3,
  type Material
} from 'three'
import type { ScrollState } from '../../core/Loop'
import type { SceneTier } from './detectSceneTier'
import { createSlattedCrate } from './createSlattedCrate'
import { FLOOR_SURFACE_Y } from './stageConstants'
import {
  createBenchMaterial,
  createBrassPropMaterial,
  createCrateBandMaterial,
  createCrateWoodMaterial,
  createPaperMaterial,
  createRopeMaterial,
  computeWindowBoost
} from './workshopMaterials'

export interface WorkshopProps {
  group: Group
  crateMaterials: MeshStandardMaterial[]
  tick: (scroll: ScrollState) => void
  dispose: () => void
}

const tmpMatrix = new Matrix4()
const tmpPosition = new Vector3()
const tmpScale = new Vector3(1, 1, 1)

const CRATE_GEOMETRY = new BoxGeometry(0.6, 0.5, 0.6)
const PAPER_GEOMETRY = new BoxGeometry(0.35, 0.02, 0.45)

const FULL_CRATE_LAYOUT: Array<{ x: number; z: number; scale: number; rotY: number }> = [
  { x: -3.2, z: 3.6, scale: 1.42, rotY: 0.4 },
  { x: 3.4, z: 3.7, scale: 1.4, rotY: -0.48 },
  { x: -6.2, z: 3.8, scale: 1.1, rotY: 0.8 },
  { x: 6.2, z: 3.8, scale: 0.85, rotY: -0.6 },
  { x: -3.2, z: 7.0, scale: 1.15, rotY: 1.1 },
  { x: 3.2, z: 7.0, scale: 0.9, rotY: -1.0 },
  { x: -5.8, z: 6.4, scale: 0.8, rotY: 0.15 },
  { x: 5.8, z: 6.4, scale: 1.05, rotY: -0.2 },
  { x: -3.8, z: 3.9, scale: 1.41, rotY: 0.62 },
  { x: 3.6, z: 3.8, scale: 1.42, rotY: -0.35 },
  { x: -4.0, z: 4.1, scale: 1.3, rotY: 0.55 },
  { x: 4.0, z: 4.0, scale: 1.32, rotY: -0.45 }
]

const LITE_CRATE_LAYOUT: Array<{ x: number; z: number; scale: number; rotY: number }> = [
  { x: -3.4, z: 4.4, scale: 1.18, rotY: 0.25 },
  { x: 3.4, z: 4.6, scale: 1.15, rotY: -0.35 },
  { x: -3.8, z: 4.8, scale: 1.17, rotY: 0.6 },
  { x: 3.2, z: 4.5, scale: 1.15, rotY: -0.5 }
]

const FULL_PROXY_LAYOUT: Array<{
  x: number
  z: number
  sx: number
  sy: number
  sz: number
  rotY: number
  yOffset: number
}> = [
  { x: -4.4, z: 1.4, sx: 1.55, sy: 1.35, sz: 1.15, rotY: 0.22, yOffset: 0.02 },
  { x: -3.2, z: 1.8, sx: 1.35, sy: 1.15, sz: 1.05, rotY: 0.55, yOffset: -0.02 },
  { x: 4.4, z: 1.4, sx: 1.55, sy: 1.35, sz: 1.15, rotY: -0.22, yOffset: 0.02 },
  { x: 3.2, z: 1.8, sx: 1.35, sy: 1.15, sz: 1.05, rotY: -0.55, yOffset: -0.02 },
  { x: -3.8, z: 2.2, sx: 1.25, sy: 1.0, sz: 0.95, rotY: 0.35, yOffset: 0.01 },
  { x: 3.8, z: 2.2, sx: 1.25, sy: 1.0, sz: 0.95, rotY: -0.35, yOffset: 0.01 }
]

const LITE_PROXY_LAYOUT: Array<{ x: number; z: number; scale: number; rotY: number }> = [
  { x: -3.8, z: 4.2, scale: 1.25, rotY: 0.15 },
  { x: 3.8, z: 4.2, scale: 1.25, rotY: -0.15 }
]

const PAPER_CRATE_INDICES = [0, 8, 10] as const
const BRASS_CRATE_INDEX = 1
const ROPE_CRATE_INDICES = [6, 5] as const

function addSlattedProxyCrates(
  group: Group,
  tier: SceneTier,
  crateMaterial: MeshStandardMaterial,
  bandMaterial: MeshStandardMaterial,
  slattedDisposers: Array<() => void>
): void {
  const crateHeight = 0.5

  if (tier === 'full') {
    for (const proxy of FULL_PROXY_LAYOUT) {
      const w = 0.6 * proxy.sx
      const h = crateHeight * proxy.sy
      const d = 0.6 * proxy.sz
      const { group: slats, dispose } = createSlattedCrate(w, h, d, crateMaterial, bandMaterial)
      const centerY = FLOOR_SURFACE_Y + proxy.yOffset + h / 2
      slats.position.set(proxy.x, centerY, proxy.z)
      slats.rotation.y = proxy.rotY
      slats.renderOrder = 2
      group.add(slats)
      slattedDisposers.push(dispose)
    }
    return
  }

  for (const proxy of LITE_PROXY_LAYOUT) {
    const scale = proxy.scale
    const w = 0.6 * scale
    const h = crateHeight * scale * 0.95
    const d = 0.6 * scale
    const { group: slats, dispose } = createSlattedCrate(w, h, d, crateMaterial, bandMaterial)
    slats.position.set(proxy.x, FLOOR_SURFACE_Y + h / 2, proxy.z)
    slats.rotation.y = proxy.rotY
    group.add(slats)
    slattedDisposers.push(dispose)
  }
}

function addBrassHorn(
  group: Group,
  layout: typeof FULL_CRATE_LAYOUT,
  brassMaterial: MeshStandardMaterial,
  geometries: Set<{ dispose: () => void }>,
  materials: Set<Material>
): void {
  const crate = layout[BRASS_CRATE_INDEX]
  if (!crate) return

  const hornGeom = new CylinderGeometry(0.06, 0.14, 0.28, 8, 1, false)
  const horn = new Mesh(hornGeom, brassMaterial)
  const crateHeight = 0.5
  const topY = FLOOR_SURFACE_Y + crateHeight * crate.scale * 0.95 + 0.14
  horn.position.set(crate.x + 0.12, topY, crate.z - 0.08)
  horn.rotation.set(-0.35, crate.rotY + 0.4, 0.15)
  horn.renderOrder = 3
  geometries.add(hornGeom)
  materials.add(brassMaterial)
  group.add(horn)
}

function addBenchProxy(
  group: Group,
  benchMaterial: MeshStandardMaterial,
  geometries: Set<{ dispose: () => void }>,
  materials: Set<Material>
): void {
  const benchGeom = new BoxGeometry(1.8, 0.72, 0.55)
  const bench = new Mesh(benchGeom, benchMaterial)
  bench.position.set(-4.0, FLOOR_SURFACE_Y + 0.36, 1.6)
  bench.rotation.y = 0.12
  bench.renderOrder = 1
  geometries.add(benchGeom)
  materials.add(benchMaterial)
  group.add(bench)
}

function addRope(
  group: Group,
  anchor: { x: number; z: number; scale: number },
  material: MeshStandardMaterial,
  geometries: Set<{ dispose: () => void }>,
  materials: Set<Material>,
  offset: Vector3
): void {
  const ropeCurve = new CatmullRomCurve3([
    new Vector3(anchor.x - 0.15, FLOOR_SURFACE_Y + 0.55, anchor.z - 0.1).add(offset),
    new Vector3(anchor.x + 0.05, FLOOR_SURFACE_Y + 0.35, anchor.z + 0.2).add(offset),
    new Vector3(anchor.x + 0.25, FLOOR_SURFACE_Y + 0.2, anchor.z + 0.35).add(offset),
    new Vector3(anchor.x + 0.4, FLOOR_SURFACE_Y + 0.08, anchor.z + 0.5).add(offset)
  ])
  const ropeGeometry = new TubeGeometry(ropeCurve, 24, 0.025, 6, false)
  const rope = new Mesh(ropeGeometry, material)
  geometries.add(ropeGeometry)
  materials.add(material)
  group.add(rope)
}

export function createWorkshopProps(tier: SceneTier): WorkshopProps {
  const group = new Group()
  const geometries = new Set<{ dispose: () => void }>()
  const materials = new Set<Material>()
  const slattedDisposers: Array<() => void> = []
  const crateMaterials: MeshStandardMaterial[] = []

  const layout = tier === 'full' ? FULL_CRATE_LAYOUT : LITE_CRATE_LAYOUT
  const crateMaterial = createCrateWoodMaterial()
  const bandMaterial = createCrateBandMaterial()
  crateMaterials.push(crateMaterial, bandMaterial)
  materials.add(crateMaterial)
  materials.add(bandMaterial)

  const crateHeight = 0.5
  const crates = new InstancedMesh(CRATE_GEOMETRY, crateMaterial, layout.length)

  layout.forEach((crate, index) => {
    tmpScale.set(crate.scale, crate.scale * 0.95, crate.scale)
    tmpPosition.set(crate.x, FLOOR_SURFACE_Y + (crateHeight * tmpScale.y) / 2, crate.z)
    tmpMatrix.identity()
    tmpMatrix.makeRotationY(crate.rotY)
    tmpMatrix.scale(tmpScale)
    tmpMatrix.setPosition(tmpPosition)
    crates.setMatrixAt(index, tmpMatrix)
  })
  crates.instanceMatrix.needsUpdate = true
  group.add(crates)

  addSlattedProxyCrates(group, tier, crateMaterial, bandMaterial, slattedDisposers)

  if (tier === 'full') {
    const brassMaterial = createBrassPropMaterial()
    materials.add(brassMaterial)
    addBrassHorn(group, layout, brassMaterial, geometries, materials)

    const benchMaterial = createBenchMaterial()
    materials.add(benchMaterial)
    addBenchProxy(group, benchMaterial, geometries, materials)

    const paperMaterial = createPaperMaterial()
    const papers = new InstancedMesh(PAPER_GEOMETRY, paperMaterial, PAPER_CRATE_INDICES.length)
    materials.add(paperMaterial)
    papers.renderOrder = 1

    PAPER_CRATE_INDICES.forEach((crateIndex, paperIndex) => {
      const crate = layout[crateIndex]!
      const paperY = FLOOR_SURFACE_Y + crateHeight * crate.scale * 0.95 + 0.02
      tmpMatrix.makeTranslation(crate.x, paperY, crate.z)
      papers.setMatrixAt(paperIndex, tmpMatrix)
    })
    papers.instanceMatrix.needsUpdate = true
    group.add(papers)

    const ropeMaterial = createRopeMaterial()
    materials.add(ropeMaterial)
    for (const crateIndex of ROPE_CRATE_INDICES) {
      const anchor = layout[crateIndex]!
      const offset =
        crateIndex === ROPE_CRATE_INDICES[1]
          ? new Vector3(0.35, 0, -0.25)
          : new Vector3(0, 0, 0)
      addRope(group, anchor, ropeMaterial, geometries, materials, offset)
    }
  }

  const tick: WorkshopProps['tick'] = (scroll) => {
    const boost = computeWindowBoost(scroll)
    const emissive = 0.08 + boost * 0.22
    for (const mat of crateMaterials) {
      mat.emissiveIntensity = emissive
    }
  }

  const dispose = () => {
    for (const fn of slattedDisposers) fn()
    for (const geometry of geometries) geometry.dispose()
    for (const material of materials) material.dispose()
  }

  return { group, crateMaterials, tick, dispose }
}
