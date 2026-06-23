import {
  BoxGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  Group,
  Mesh,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
  type Material
} from 'three'
import type { SceneTier } from './detectSceneTier'
import {
  BG_BENCH_RIGHT,
  BG_SHELF_LEFT,
  BG_STOOL,
  FLOOR_SURFACE_Y,
  VISIBLE_SIDE_BAY_X,
  VISIBLE_SIDE_BAY_Z
} from './stageConstants'
import {
  createBenchMaterial,
  createBrassPropMaterial,
  createPipePropMaterial,
  createRopeMaterial,
  createStoolMaterial
} from './workshopMaterials'

export interface WorkshopBackgroundProps {
  group: Group
  dispose: () => void
}

const PIPE_SCATTER: Array<{ x: number; z: number; rotY: number; len: number; radius: number }> = [
  { x: 5.8, z: 4.2, rotY: 0.35, len: 0.85, radius: 0.055 },
  { x: -5.4, z: 3.9, rotY: -0.25, len: 0.72, radius: 0.05 },
  { x: 6.2, z: 3.6, rotY: 0.95, len: 0.68, radius: 0.048 },
  { x: -6.0, z: 4.8, rotY: -0.65, len: 0.78, radius: 0.052 },
  { x: 4.9, z: 5.0, rotY: 0.15, len: 0.62, radius: 0.045 },
  { x: -4.6, z: 5.1, rotY: -0.4, len: 0.66, radius: 0.046 }
]

function addStool(
  group: Group,
  geometries: Set<BufferGeometry>,
  materials: Set<Material>,
  x: number,
  z: number
): void {
  const stoolMaterial = createStoolMaterial()
  materials.add(stoolMaterial)

  const seatGeom = new BoxGeometry(0.52, 0.07, 0.52)
  geometries.add(seatGeom)
  const seat = new Mesh(seatGeom, stoolMaterial)
  seat.position.set(x, FLOOR_SURFACE_Y + 0.62, z)
  group.add(seat)

  const legGeom = new BoxGeometry(0.07, 0.58, 0.07)
  geometries.add(legGeom)
  const legOffsets: Array<[number, number]> = [
    [-0.19, -0.19],
    [-0.19, 0.19],
    [0.19, -0.19],
    [0.19, 0.19]
  ]
  for (const [lx, lz] of legOffsets) {
    const leg = new Mesh(legGeom, stoolMaterial)
    leg.position.set(x + lx, FLOOR_SURFACE_Y + 0.31, z + lz)
    group.add(leg)
  }
}

function addToolShelf(
  group: Group,
  geometries: Set<BufferGeometry>,
  materials: Set<Material>,
  x: number,
  z: number
): void {
  const shelfMaterial = createBenchMaterial()
  materials.add(shelfMaterial)

  for (let i = 0; i < 4; i += 1) {
    const shelfGeom = new BoxGeometry(2.0, 0.08, 0.55)
    geometries.add(shelfGeom)
    const shelf = new Mesh(shelfGeom, shelfMaterial)
    shelf.position.set(x, FLOOR_SURFACE_Y + 0.95 + i * 0.48, z)
    shelf.rotation.y = 0.12
    group.add(shelf)
  }

  const postGeom = new BoxGeometry(0.12, 2.05, 0.12)
  geometries.add(postGeom)
  for (const px of [-0.88, 0.88]) {
    const post = new Mesh(postGeom, shelfMaterial)
    post.position.set(x + px, FLOOR_SURFACE_Y + 1.05, z)
    group.add(post)
  }

  const brassMaterial = createBrassPropMaterial()
  materials.add(brassMaterial)
  for (let i = 0; i < 3; i += 1) {
    const toolGeom = new CylinderGeometry(0.04, 0.06, 0.22, 6)
    geometries.add(toolGeom)
    const tool = new Mesh(toolGeom, brassMaterial)
    tool.position.set(x - 0.35 + i * 0.35, FLOOR_SURFACE_Y + 1.05 + i * 0.48, z + 0.12)
    tool.rotation.set(-0.2, 0.15 + i * 0.2, 0.1)
    group.add(tool)
  }
}

function addWorkBench(
  group: Group,
  geometries: Set<BufferGeometry>,
  materials: Set<Material>,
  x: number,
  z: number
): void {
  const benchMaterial = createBenchMaterial()
  materials.add(benchMaterial)

  const topGeom = new BoxGeometry(2.2, 0.1, 0.85)
  geometries.add(topGeom)
  const top = new Mesh(topGeom, benchMaterial)
  top.position.set(x, FLOOR_SURFACE_Y + 0.82, z)
  top.rotation.y = -0.18
  group.add(top)

  const legGeom = new BoxGeometry(0.1, 0.78, 0.1)
  geometries.add(legGeom)
  const legOffsets: Array<[number, number]> = [
    [-0.95, -0.32],
    [-0.95, 0.32],
    [0.95, -0.32],
    [0.95, 0.32]
  ]
  for (const [lx, lz] of legOffsets) {
    const leg = new Mesh(legGeom, benchMaterial)
    leg.position.set(x + lx, FLOOR_SURFACE_Y + 0.39, z + lz)
    leg.rotation.y = -0.18
    group.add(leg)
  }

  const crateGeom = new BoxGeometry(0.55, 0.42, 0.48)
  geometries.add(crateGeom)
  const crate = new Mesh(crateGeom, benchMaterial)
  crate.position.set(x + 0.55, FLOOR_SURFACE_Y + 0.21, z + 0.15)
  crate.rotation.y = -0.35
  group.add(crate)
}

function addPipeScatter(
  group: Group,
  geometries: Set<BufferGeometry>,
  materials: Set<Material>
): void {
  const pipeMaterial = createPipePropMaterial()
  materials.add(pipeMaterial)

  for (const pipe of PIPE_SCATTER) {
    const geom = new CylinderGeometry(pipe.radius, pipe.radius, pipe.len, 8)
    geometries.add(geom)
    const mesh = new Mesh(geom, pipeMaterial)
    mesh.position.set(pipe.x, FLOOR_SURFACE_Y + pipe.len / 2 + 0.04, pipe.z)
    mesh.rotation.set(0.12, pipe.rotY, Math.PI / 2)
    group.add(mesh)
  }
}

function addFloorRopeCoil(
  group: Group,
  geometries: Set<{ dispose: () => void }>,
  materials: Set<Material>,
  x: number,
  z: number
): void {
  const ropeMaterial = createRopeMaterial()
  materials.add(ropeMaterial)
  const y = FLOOR_SURFACE_Y + 0.06

  const ropeCurve = new CatmullRomCurve3([
    new Vector3(x - 0.28, y, z - 0.12),
    new Vector3(x - 0.08, y + 0.03, z + 0.08),
    new Vector3(x + 0.14, y, z + 0.18),
    new Vector3(x + 0.32, y + 0.025, z - 0.04)
  ])
  const ropeGeometry = new TubeGeometry(ropeCurve, 24, 0.038, 8, false)
  geometries.add(ropeGeometry)
  const rope = new Mesh(ropeGeometry, ropeMaterial)
  group.add(rope)
}

function addWallRope(
  group: Group,
  geometries: Set<{ dispose: () => void }>,
  materials: Set<Material>,
  side: 'left' | 'right'
): void {
  const ropeMaterial = createRopeMaterial()
  materials.add(ropeMaterial)
  const sign = side === 'left' ? -1 : 1
  const x = sign * (VISIBLE_SIDE_BAY_X - 0.35)
  const z = VISIBLE_SIDE_BAY_Z - 0.8

  const ropeCurve = new CatmullRomCurve3([
    new Vector3(x, 2.65, z - 0.35),
    new Vector3(x + sign * 0.08, 2.05, z + 0.05),
    new Vector3(x - sign * 0.05, 1.45, z - 0.2),
    new Vector3(x + sign * 0.06, 0.95, z + 0.15)
  ])
  const ropeGeometry = new TubeGeometry(ropeCurve, 18, 0.028, 6, false)
  geometries.add(ropeGeometry)
  const rope = new Mesh(ropeGeometry, ropeMaterial)
  group.add(rope)

  const coilCurve = new CatmullRomCurve3([
    new Vector3(x + sign * 0.15, 0.72, z + 0.25),
    new Vector3(x + sign * 0.28, 0.08, z + 0.35),
    new Vector3(x + sign * 0.12, 0.08, z + 0.55),
    new Vector3(x + sign * 0.32, 0.08, z + 0.42)
  ])
  const coilGeometry = new TubeGeometry(coilCurve, 16, 0.032, 6, false)
  geometries.add(coilGeometry)
  const coil = new Mesh(coilGeometry, ropeMaterial)
  group.add(coil)
}

export function createWorkshopBackgroundProps(tier: SceneTier): WorkshopBackgroundProps {
  const group = new Group()
  const geometries = new Set<{ dispose: () => void }>()
  const bufferGeometries = new Set<BufferGeometry>()
  const materials = new Set<Material>()

  if (tier === 'full') {
    addStool(group, bufferGeometries, materials, BG_STOOL.x, BG_STOOL.z)
    addToolShelf(group, bufferGeometries, materials, BG_SHELF_LEFT.x, BG_SHELF_LEFT.z)
    addWorkBench(group, bufferGeometries, materials, BG_BENCH_RIGHT.x, BG_BENCH_RIGHT.z)
    addPipeScatter(group, bufferGeometries, materials)
    addFloorRopeCoil(group, geometries, materials, -4.2, 5.3)
    addFloorRopeCoil(group, geometries, materials, 4.4, 5.2)
    addWallRope(group, geometries, materials, 'left')
    addWallRope(group, geometries, materials, 'right')
  }

  const dispose = () => {
    for (const geometry of bufferGeometries) geometry.dispose()
    for (const geometry of geometries) geometry.dispose()
    for (const material of materials) material.dispose()
  }

  return { group, dispose }
}
