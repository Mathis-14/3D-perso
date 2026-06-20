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
  type BufferGeometry,
  type Material
} from 'three'
import type { ScrollState } from '../../core/Loop'
import type { SceneTier } from './detectSceneTier'
import { buildDepthCrateGeometry, buildHeroCrateGeometry } from './buildCrateModule'
import { FLOOR_SURFACE_Y } from './stageConstants'
import {
  createBenchMaterial,
  createBrassPropMaterial,
  createCrateWoodMaterial,
  createIronBandMaterial,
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

const PAPER_GEOMETRY = new BoxGeometry(0.35, 0.02, 0.45)
const CRATE_HEIGHT = 0.5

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

const FLOOR_PAPER_LAYOUT: Array<{ x: number; z: number; rotY: number; sx: number; sz: number }> = [
  { x: -4.1, z: 1.55, rotY: 0.3, sx: 1.0, sz: 0.85 },
  { x: -3.5, z: 1.85, rotY: -0.15, sx: 0.9, sz: 1.0 },
  { x: -4.6, z: 2.05, rotY: 0.5, sx: 1.1, sz: 0.75 },
  { x: 3.9, z: 1.65, rotY: -0.4, sx: 0.95, sz: 0.9 },
  { x: 3.4, z: 2.0, rotY: 0.2, sx: 0.85, sz: 1.05 },
  { x: 4.5, z: 1.45, rotY: -0.25, sx: 1.0, sz: 0.8 }
]

const PAPER_CRATE_INDICES = [0, 8, 10] as const
const BRASS_CRATE_INDEX = 1
const ROPE_CRATE_INDICES = [6, 5, 0] as const

function addHeroCrate(
  group: Group,
  geometries: Set<BufferGeometry>,
  woodMaterial: MeshStandardMaterial,
  ironMaterial: MeshStandardMaterial,
  width: number,
  height: number,
  depth: number,
  x: number,
  y: number,
  z: number,
  rotY: number
): void {
  const geometry = buildHeroCrateGeometry(width, height, depth)
  geometries.add(geometry)
  const crate = new Mesh(geometry, [woodMaterial, ironMaterial])
  crate.position.set(x, y, z)
  crate.rotation.y = rotY
  crate.renderOrder = 2
  group.add(crate)
}

function addBenchWithLegs(
  group: Group,
  benchMaterial: MeshStandardMaterial,
  geometries: Set<{ dispose: () => void }>,
  materials: Set<Material>
): void {
  const topGeom = new BoxGeometry(1.8, 0.08, 0.55)
  const top = new Mesh(topGeom, benchMaterial)
  top.position.set(-4.0, FLOOR_SURFACE_Y + 0.68, 1.6)
  top.rotation.y = 0.12
  geometries.add(topGeom)
  materials.add(benchMaterial)
  group.add(top)

  const legGeom = new BoxGeometry(0.08, 0.6, 0.08)
  geometries.add(legGeom)
  const legOffsets: Array<[number, number]> = [
    [-0.82, -0.2],
    [-0.82, 0.2],
    [0.82, -0.2],
    [0.82, 0.2]
  ]
  for (const [lx, lz] of legOffsets) {
    const leg = new Mesh(legGeom, benchMaterial)
    leg.position.set(-4.0 + lx, FLOOR_SURFACE_Y + 0.3, 1.6 + lz)
    leg.rotation.y = 0.12
    group.add(leg)
  }
}

function addRope(
  group: Group,
  anchor: { x: number; z: number },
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
  const crateGeometries = new Set<BufferGeometry>()
  const materials = new Set<Material>()
  const crateMaterials: MeshStandardMaterial[] = []

  const layout = tier === 'full' ? FULL_CRATE_LAYOUT : LITE_CRATE_LAYOUT
  const woodMaterial = createCrateWoodMaterial()
  const ironMaterial = createIronBandMaterial()
  crateMaterials.push(woodMaterial, ironMaterial)
  materials.add(woodMaterial)
  materials.add(ironMaterial)

  const depthGeometry = buildDepthCrateGeometry()
  crateGeometries.add(depthGeometry)
  const depthCrates = new InstancedMesh(depthGeometry, woodMaterial, layout.length)

  layout.forEach((crate, index) => {
    tmpScale.set(crate.scale, crate.scale * 0.95, crate.scale)
    tmpPosition.set(crate.x, FLOOR_SURFACE_Y + (CRATE_HEIGHT * tmpScale.y) / 2, crate.z)
    tmpMatrix.identity()
    tmpMatrix.makeRotationY(crate.rotY)
    tmpMatrix.scale(tmpScale)
    tmpMatrix.setPosition(tmpPosition)
    depthCrates.setMatrixAt(index, tmpMatrix)
  })
  depthCrates.instanceMatrix.needsUpdate = true
  group.add(depthCrates)

  if (tier === 'full') {
    for (const proxy of FULL_PROXY_LAYOUT) {
      const w = 0.6 * proxy.sx
      const h = CRATE_HEIGHT * proxy.sy
      const d = 0.6 * proxy.sz
      const centerY = FLOOR_SURFACE_Y + proxy.yOffset + h / 2
      addHeroCrate(
        group,
        crateGeometries,
        woodMaterial,
        ironMaterial,
        w,
        h,
        d,
        proxy.x,
        centerY,
        proxy.z,
        proxy.rotY
      )
    }
  } else {
    for (const proxy of LITE_PROXY_LAYOUT) {
      const scale = proxy.scale
      const w = 0.6 * scale
      const h = CRATE_HEIGHT * scale * 0.95
      const d = 0.6 * scale
      addHeroCrate(
        group,
        crateGeometries,
        woodMaterial,
        ironMaterial,
        w,
        h,
        d,
        proxy.x,
        FLOOR_SURFACE_Y + h / 2,
        proxy.z,
        proxy.rotY
      )
    }
  }

  if (tier === 'full') {
    const brassMaterial = createBrassPropMaterial()
    materials.add(brassMaterial)
    const crate = layout[BRASS_CRATE_INDEX]
    if (crate) {
      const hornGeom = new CylinderGeometry(0.06, 0.14, 0.28, 8, 1, false)
      const horn = new Mesh(hornGeom, brassMaterial)
      const topY = FLOOR_SURFACE_Y + CRATE_HEIGHT * crate.scale * 0.95 + 0.14
      horn.position.set(crate.x + 0.12, topY, crate.z - 0.08)
      horn.rotation.set(-0.35, crate.rotY + 0.4, 0.15)
      horn.renderOrder = 3
      geometries.add(hornGeom)
      group.add(horn)
    }

    const benchMaterial = createBenchMaterial()
    materials.add(benchMaterial)
    addBenchWithLegs(group, benchMaterial, geometries, materials)

    const paperMaterial = createPaperMaterial()
    materials.add(paperMaterial)
    const cratePaperCount = PAPER_CRATE_INDICES.length
    const floorPaperCount = FLOOR_PAPER_LAYOUT.length
    const papers = new InstancedMesh(
      PAPER_GEOMETRY,
      paperMaterial,
      cratePaperCount + floorPaperCount
    )
    papers.renderOrder = 1

    PAPER_CRATE_INDICES.forEach((crateIndex, paperIndex) => {
      const c = layout[crateIndex]!
      const paperY = FLOOR_SURFACE_Y + CRATE_HEIGHT * c.scale * 0.95 + 0.02
      tmpMatrix.makeTranslation(c.x, paperY, c.z)
      papers.setMatrixAt(paperIndex, tmpMatrix)
    })

    FLOOR_PAPER_LAYOUT.forEach((paper, index) => {
      tmpMatrix.identity()
      tmpMatrix.makeRotationY(paper.rotY)
      tmpMatrix.scale(new Vector3(paper.sx, 1, paper.sz))
      tmpMatrix.setPosition(paper.x, FLOOR_SURFACE_Y + 0.015, paper.z)
      papers.setMatrixAt(cratePaperCount + index, tmpMatrix)
    })
    papers.instanceMatrix.needsUpdate = true
    group.add(papers)

    const ropeMaterial = createRopeMaterial()
    materials.add(ropeMaterial)
    const ropeOffsets = [
      new Vector3(0, 0, 0),
      new Vector3(0.35, 0, -0.25),
      new Vector3(-0.2, 0, 0.15)
    ]
    ROPE_CRATE_INDICES.forEach((crateIndex, i) => {
      const anchor = layout[crateIndex]!
      addRope(group, anchor, ropeMaterial, geometries, materials, ropeOffsets[i] ?? new Vector3())
    })
    addRope(
      group,
      { x: -4.0, z: 1.55 },
      ropeMaterial,
      geometries,
      materials,
      new Vector3(0, 0, 0)
    )
  }

  const tick: WorkshopProps['tick'] = (scroll) => {
    const boost = computeWindowBoost(scroll)
    const emissive = 0.08 + boost * 0.22
    woodMaterial.emissiveIntensity = emissive
  }

  const dispose = () => {
    for (const geometry of crateGeometries) geometry.dispose()
    for (const geometry of geometries) geometry.dispose()
    for (const material of materials) material.dispose()
  }

  return { group, crateMaterials, tick, dispose }
}
