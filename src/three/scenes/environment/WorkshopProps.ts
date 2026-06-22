import {
  BoxGeometry,
  CatmullRomCurve3,
  Color,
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
  createCrateInteriorMaterial,
  createDepthCrateWoodMaterial,
  createIronBandMaterial,
  createPaperMaterial,
  createPipePropMaterial,
  createRopeMaterial,
  createStoolMaterial,
  computeWindowBoost
} from './workshopMaterials'

export interface WorkshopProps {
  group: Group
  /** Hero foreground wood — receives PBR maps. */
  crateMaterials: MeshStandardMaterial[]
  /** Midground instanced wood — lighter map bind. */
  depthCrateMaterials: MeshStandardMaterial[]
  tick: (scroll: ScrollState) => void
  dispose: () => void
}

const tmpMatrix = new Matrix4()
const tmpPosition = new Vector3()
const tmpScale = new Vector3(1, 1, 1)
const scratchEmissive = new Color()

const PAPER_GEOMETRY = new BoxGeometry(0.35, 0.02, 0.45)
const CRATE_HEIGHT = 0.5

/** props-v2 silhouette band (z ≤ 4.1) + perimeter depth (z ≥ 6.4). */
const FULL_CRATE_LAYOUT: Array<{ x: number; z: number; scale: number; rotY: number }> = [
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

const MID_SILHOUETTE_Z = 4.25

const LITE_CRATE_LAYOUT: Array<{ x: number; z: number; scale: number; rotY: number }> = [
  { x: -3.4, z: 4.2, scale: 1.18, rotY: 0.25 },
  { x: 3.4, z: 4.3, scale: 1.15, rotY: -0.35 },
  { x: -3.8, z: 4.5, scale: 1.17, rotY: 0.6 },
  { x: 3.2, z: 4.2, scale: 1.15, rotY: -0.5 }
]

/** Foreground heroes — z 1.65–2.05, |x| 3.35–3.85; in-frustum lower-thirds per ref. */
const FULL_PROXY_LAYOUT: Array<{
  x: number
  z: number
  sx: number
  sy: number
  sz: number
  rotY: number
  yOffset: number
}> = [
  { x: -4.05, z: 1.52, sx: 1.58, sy: 1.38, sz: 1.18, rotY: 0.3, yOffset: 0 },
  { x: -3.72, z: 1.58, sx: 1.38, sy: 1.18, sz: 1.06, rotY: 0.58, yOffset: 0 },
  { x: 4.08, z: 1.48, sx: 1.62, sy: 1.48, sz: 1.2, rotY: -0.24, yOffset: 0 },
  { x: 3.78, z: 1.55, sx: 1.4, sy: 1.25, sz: 1.08, rotY: -0.5, yOffset: 0 },
  { x: 4.02, z: 1.62, sx: 1.22, sy: 1.05, sz: 0.95, rotY: -0.12, yOffset: 0.52 }
]

/** Lite heroes — VOID mobile portrait frustum: |x| ≤ ~0.70 @ z 0.55–0.95 (375×812). */
const LITE_PROXY_LAYOUT: Array<{ x: number; z: number; scale: number; rotY: number }> = [
  { x: -0.66, z: 0.92, scale: 1.1, rotY: 0.22 },
  { x: 0.64, z: 0.68, scale: 1.08, rotY: -0.2 }
]

const FLOOR_PAPER_LAYOUT: Array<{ x: number; z: number; rotY: number; sx: number; sz: number }> = [
  { x: -3.92, z: 1.52, rotY: 0.3, sx: 1.0, sz: 0.85 },
  { x: -3.42, z: 1.68, rotY: -0.15, sx: 0.9, sz: 1.0 },
  { x: -4.18, z: 1.82, rotY: 0.5, sx: 1.1, sz: 0.75 },
  { x: 3.88, z: 1.58, rotY: -0.4, sx: 0.95, sz: 0.9 },
  { x: 3.38, z: 1.72, rotY: 0.2, sx: 0.85, sz: 1.05 },
  { x: 4.12, z: 1.48, rotY: -0.25, sx: 1.0, sz: 0.8 }
]

/** Hero proxy indices for crate-top papers. */
const PAPER_HERO_INDICES = [0, 2, 4] as const
const BRASS_HERO_INDEX = 3
const ROPE_HERO_ANCHORS: Array<{ x: number; z: number; yScale: number }> = [
  { x: -4.05, z: 1.52, yScale: 1.38 },
  { x: 3.78, z: 1.55, yScale: 1.25 },
  { x: 4.08, z: 1.48, yScale: 1.48 }
]

function heroTopY(proxy: (typeof FULL_PROXY_LAYOUT)[number]): number {
  const h = CRATE_HEIGHT * proxy.sy
  return FLOOR_SURFACE_Y + proxy.yOffset + h + 0.02
}

function fillInstancedCrates(
  group: Group,
  layout: Array<{ x: number; z: number; scale: number; rotY: number }>,
  geometry: BufferGeometry,
  material: MeshStandardMaterial
): InstancedMesh | null {
  if (layout.length === 0) return null
  const mesh = new InstancedMesh(geometry, material, layout.length)
  layout.forEach((crate, index) => {
    tmpScale.set(crate.scale, crate.scale * 0.95, crate.scale)
    tmpPosition.set(crate.x, FLOOR_SURFACE_Y + (CRATE_HEIGHT * tmpScale.y) / 2, crate.z)
    tmpMatrix.identity()
    tmpMatrix.makeRotationY(crate.rotY)
    tmpMatrix.scale(tmpScale)
    tmpMatrix.setPosition(tmpPosition)
    mesh.setMatrixAt(index, tmpMatrix)
  })
  mesh.instanceMatrix.needsUpdate = true
  mesh.renderOrder = 2
  group.add(mesh)
  return mesh
}

function addHeroCrate(
  group: Group,
  geometries: Set<BufferGeometry>,
  woodMaterial: MeshStandardMaterial,
  interiorMaterial: MeshStandardMaterial,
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
  const crate = new Mesh(geometry, [woodMaterial, interiorMaterial, ironMaterial])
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
  top.position.set(-3.78, FLOOR_SURFACE_Y + 0.68, 1.58)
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
    leg.position.set(-3.78 + lx, FLOOR_SURFACE_Y + 0.3, 1.58 + lz)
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
  offset: Vector3,
  startHeight: number
): void {
  const ropeCurve = new CatmullRomCurve3([
    new Vector3(anchor.x - 0.12, startHeight, anchor.z - 0.08).add(offset),
    new Vector3(anchor.x + 0.04, startHeight * 0.65, anchor.z + 0.14).add(offset),
    new Vector3(anchor.x + 0.22, FLOOR_SURFACE_Y + 0.22, anchor.z + 0.28).add(offset),
    new Vector3(anchor.x + 0.38, FLOOR_SURFACE_Y + 0.06, anchor.z + 0.48).add(offset)
  ])
  const ropeGeometry = new TubeGeometry(ropeCurve, 24, 0.028, 6, false)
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
  const depthCrateMaterials: MeshStandardMaterial[] = []

  const layout = tier === 'full' ? FULL_CRATE_LAYOUT : LITE_CRATE_LAYOUT
  const heroWoodMaterial = createCrateWoodMaterial()
  const depthWoodMaterial = createDepthCrateWoodMaterial()
  const interiorMaterial = createCrateInteriorMaterial()
  const ironMaterial = createIronBandMaterial()
  crateMaterials.push(heroWoodMaterial)
  depthCrateMaterials.push(depthWoodMaterial)
  materials.add(heroWoodMaterial)
  materials.add(depthWoodMaterial)
  materials.add(interiorMaterial)
  materials.add(ironMaterial)

  const depthGeometry = buildDepthCrateGeometry()
  crateGeometries.add(depthGeometry)

  if (tier === 'full') {
    fillInstancedCrates(group, FULL_CRATE_LAYOUT, depthGeometry, heroWoodMaterial)
  } else {
    fillInstancedCrates(group, layout, depthGeometry, heroWoodMaterial)
  }

  if (tier === 'full') {
    for (const proxy of FULL_PROXY_LAYOUT) {
      const w = 0.6 * proxy.sx
      const h = CRATE_HEIGHT * proxy.sy
      const d = 0.6 * proxy.sz
      const centerY = FLOOR_SURFACE_Y + proxy.yOffset + h / 2
      addHeroCrate(
        group,
        crateGeometries,
        heroWoodMaterial,
        interiorMaterial,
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
        heroWoodMaterial,
        interiorMaterial,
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
    const brassHost = FULL_PROXY_LAYOUT[BRASS_HERO_INDEX]
    if (brassHost) {
      const hornGeom = new CylinderGeometry(0.06, 0.14, 0.28, 8, 1, false)
      const horn = new Mesh(hornGeom, brassMaterial)
      horn.position.set(brassHost.x + 0.14, heroTopY(brassHost) + 0.12, brassHost.z - 0.06)
      horn.rotation.set(-0.35, brassHost.rotY + 0.35, 0.12)
      horn.renderOrder = 3
      geometries.add(hornGeom)
      group.add(horn)
    }

    const benchMaterial = createBenchMaterial()
    materials.add(benchMaterial)
    addBenchWithLegs(group, benchMaterial, geometries, materials)

    const paperMaterial = createPaperMaterial()
    materials.add(paperMaterial)
    const cratePaperCount = PAPER_HERO_INDICES.length
    const floorPaperCount = FLOOR_PAPER_LAYOUT.length
    const papers = new InstancedMesh(
      PAPER_GEOMETRY,
      paperMaterial,
      cratePaperCount + floorPaperCount
    )
    papers.renderOrder = 1

    PAPER_HERO_INDICES.forEach((heroIndex, paperIndex) => {
      const proxy = FULL_PROXY_LAYOUT[heroIndex]!
      tmpMatrix.makeTranslation(proxy.x, heroTopY(proxy), proxy.z)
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
      new Vector3(0.28, 0, -0.18),
      new Vector3(-0.15, 0, 0.12)
    ]
    ROPE_HERO_ANCHORS.forEach((anchor, i) => {
      const startHeight =
        FLOOR_SURFACE_Y + CRATE_HEIGHT * anchor.yScale * 0.95 * 0.92
      addRope(
        group,
        anchor,
        ropeMaterial,
        geometries,
        materials,
        ropeOffsets[i] ?? new Vector3(),
        startHeight
      )
    })
    addRope(
      group,
      { x: -3.85, z: 1.52 },
      ropeMaterial,
      geometries,
      materials,
      new Vector3(0, 0, 0),
      FLOOR_SURFACE_Y + 0.08
    )

    const pipeMaterial = createPipePropMaterial()
    const stoolMaterial = createStoolMaterial()
    materials.add(pipeMaterial)
    materials.add(stoolMaterial)

    const pipeGeom = new CylinderGeometry(0.045, 0.045, 1.15, 8)
    const pipe = new Mesh(pipeGeom, pipeMaterial)
    pipe.position.set(-4.8, FLOOR_SURFACE_Y + 0.58, 3.9)
    pipe.rotation.z = 0.08
    pipe.rotation.x = 0.05
    geometries.add(pipeGeom)
    group.add(pipe)

    const stoolGeom = new BoxGeometry(0.34, 0.42, 0.34)
    const stool = new Mesh(stoolGeom, stoolMaterial)
    stool.position.set(-4.95, FLOOR_SURFACE_Y + 0.21, 4.12)
    stool.rotation.y = 0.35
    geometries.add(stoolGeom)
    group.add(stool)
  }

  const tick: WorkshopProps['tick'] = (scroll) => {
    const boost = computeWindowBoost(scroll)
    heroWoodMaterial.emissive.copy(scratchEmissive.set('#4a3828').lerp(new Color('#9a6848'), boost * 0.5))
    heroWoodMaterial.emissiveIntensity = 0.14 + boost * 0.22
    heroWoodMaterial.envMapIntensity = 0.44 + boost * 0.08
    depthWoodMaterial.emissiveIntensity = 0.08 + boost * 0.1
    depthWoodMaterial.envMapIntensity = 0.36 + boost * 0.06
    ironMaterial.emissiveIntensity = 0.025 + boost * 0.045
  }

  const dispose = () => {
    for (const geometry of crateGeometries) geometry.dispose()
    for (const geometry of geometries) geometry.dispose()
    for (const material of materials) material.dispose()
  }

  return { group, crateMaterials, depthCrateMaterials, tick, dispose }
}
