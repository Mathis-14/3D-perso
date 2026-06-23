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
import { FLOOR_SURFACE_Y } from './stageConstants'
import {
  createPipePropMaterial,
  createRopeMaterial,
  createStoolMaterial,
  createBenchMaterial
} from './workshopMaterials'

export interface WorkshopBackgroundProps {
  group: Group
  dispose: () => void
}

const PIPE_SCATTER: Array<{ x: number; y: number; z: number; rotY: number; len: number }> = [
  { x: 6.1, y: FLOOR_SURFACE_Y + 0.18, z: -3.8, rotY: 0.35, len: 0.55 },
  { x: -6.4, y: FLOOR_SURFACE_Y + 0.22, z: -4.6, rotY: -0.2, len: 0.48 },
  { x: 5.5, y: FLOOR_SURFACE_Y + 0.15, z: -5.1, rotY: 0.85, len: 0.42 },
  { x: -5.9, y: FLOOR_SURFACE_Y + 0.2, z: -3.2, rotY: -0.55, len: 0.5 }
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

  const seatGeom = new BoxGeometry(0.38, 0.05, 0.38)
  geometries.add(seatGeom)
  const seat = new Mesh(seatGeom, stoolMaterial)
  seat.position.set(x, FLOOR_SURFACE_Y + 0.52, z)
  group.add(seat)

  const legGeom = new BoxGeometry(0.05, 0.48, 0.05)
  geometries.add(legGeom)
  const legOffsets: Array<[number, number]> = [
    [-0.14, -0.14],
    [-0.14, 0.14],
    [0.14, -0.14],
    [0.14, 0.14]
  ]
  for (const [lx, lz] of legOffsets) {
    const leg = new Mesh(legGeom, stoolMaterial)
    leg.position.set(x + lx, FLOOR_SURFACE_Y + 0.26, z + lz)
    group.add(leg)
  }
}

function addShelfProxy(
  group: Group,
  geometries: Set<BufferGeometry>,
  materials: Set<Material>,
  x: number,
  z: number
): void {
  const shelfMaterial = createBenchMaterial()
  materials.add(shelfMaterial)

  for (let i = 0; i < 3; i += 1) {
    const shelfGeom = new BoxGeometry(1.4, 0.06, 0.35)
    geometries.add(shelfGeom)
    const shelf = new Mesh(shelfGeom, shelfMaterial)
    shelf.position.set(x, FLOOR_SURFACE_Y + 0.85 + i * 0.42, z)
    shelf.rotation.y = 0.08
    group.add(shelf)
  }

  const postGeom = new BoxGeometry(0.08, 1.35, 0.08)
  geometries.add(postGeom)
  for (const px of [-0.62, 0.62]) {
    const post = new Mesh(postGeom, shelfMaterial)
    post.position.set(x + px, FLOOR_SURFACE_Y + 0.72, z)
    group.add(post)
  }
}

function addPipeScatter(
  group: Group,
  geometries: Set<BufferGeometry>,
  materials: Set<Material>
): void {
  const pipeMaterial = createPipePropMaterial()
  materials.add(pipeMaterial)

  for (const pipe of PIPE_SCATTER) {
    const geom = new CylinderGeometry(0.035, 0.035, pipe.len, 8)
    geometries.add(geom)
    const mesh = new Mesh(geom, pipeMaterial)
    mesh.position.set(pipe.x, pipe.y + pipe.len / 2, pipe.z)
    mesh.rotation.set(0.15, pipe.rotY, Math.PI / 2)
    group.add(mesh)
  }
}

function addWallRope(
  group: Group,
  geometries: Set<{ dispose: () => void }>,
  materials: Set<Material>
): void {
  const ropeMaterial = createRopeMaterial()
  materials.add(ropeMaterial)

  const ropeCurve = new CatmullRomCurve3([
    new Vector3(-11.85, 2.1, -2.8),
    new Vector3(-11.82, 1.6, -2.4),
    new Vector3(-11.84, 1.15, -2.9),
    new Vector3(-11.83, 0.75, -2.5)
  ])
  const ropeGeometry = new TubeGeometry(ropeCurve, 16, 0.018, 6, false)
  geometries.add(ropeGeometry)
  const rope = new Mesh(ropeGeometry, ropeMaterial)
  group.add(rope)
}

export function createWorkshopBackgroundProps(tier: SceneTier): WorkshopBackgroundProps {
  const group = new Group()
  const geometries = new Set<{ dispose: () => void }>()
  const bufferGeometries = new Set<BufferGeometry>()
  const materials = new Set<Material>()

  if (tier === 'full') {
    addStool(group, bufferGeometries, materials, -5.8, -3.4)
    addShelfProxy(group, bufferGeometries, materials, -6.2, -4.2)
    addPipeScatter(group, bufferGeometries, materials)
    addWallRope(group, geometries, materials)
  }

  const dispose = () => {
    for (const geometry of bufferGeometries) geometry.dispose()
    for (const geometry of geometries) geometry.dispose()
    for (const material of materials) material.dispose()
  }

  return { group, dispose }
}
