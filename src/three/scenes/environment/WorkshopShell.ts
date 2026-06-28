import {
  BoxGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  type Material
} from 'three'
import type { ScrollState } from '../../core/Loop'
import type { SceneTier } from './detectSceneTier'
import { BACK_WALL_Z, ROOM_DEPTH, ROOM_HEIGHT, ROOM_WIDTH, SIDE_WALL_X } from './stageConstants'
import { createBeamMaterial, createBrickWallMaterial } from './workshopMaterials'

export interface WorkshopShell {
  group: Group
  windowMaterials: MeshPhysicalMaterial[]
  woodMaterials: MeshStandardMaterial[]
  tickWindowIntensity: (time: number, scroll: ScrollState, reducedMotion: boolean) => void
  dispose: () => void
}

function trackDispose(
  geometries: Set<{ dispose: () => void }>,
  materials: Set<Material>,
  geometry: { dispose: () => void },
  material: Material
) {
  geometries.add(geometry)
  materials.add(material)
}

export function createWorkshopShell(tier: SceneTier): WorkshopShell {
  const group = new Group()
  const brickMaterial = createBrickWallMaterial()
  const beamMaterial = createBeamMaterial()
  const woodMaterials: MeshStandardMaterial[] = [brickMaterial, beamMaterial]
  const geometries = new Set<{ dispose: () => void }>()
  const materials = new Set<Material>()

  const backWallGeometry = new PlaneGeometry(ROOM_WIDTH, ROOM_HEIGHT)
  const backWall = new Mesh(backWallGeometry, brickMaterial)
  backWall.position.set(0, ROOM_HEIGHT / 2 - 1.2, BACK_WALL_Z)
  group.add(backWall)
  trackDispose(geometries, materials, backWallGeometry, brickMaterial)

  if (tier === 'full') {
    const sideWallGeometry = new PlaneGeometry(ROOM_DEPTH, ROOM_HEIGHT)
    const leftWall = new Mesh(sideWallGeometry, brickMaterial)
    leftWall.rotation.y = Math.PI / 2
    leftWall.position.set(-SIDE_WALL_X, ROOM_HEIGHT / 2 - 1.2, 0)
    group.add(leftWall)
    trackDispose(geometries, materials, sideWallGeometry, brickMaterial)

    const rightWallGeometry = new PlaneGeometry(ROOM_DEPTH, ROOM_HEIGHT)
    const rightWall = new Mesh(rightWallGeometry, brickMaterial)
    rightWall.rotation.y = -Math.PI / 2
    rightWall.position.set(SIDE_WALL_X, ROOM_HEIGHT / 2 - 1.2, 0)
    group.add(rightWall)
    trackDispose(geometries, materials, rightWallGeometry, brickMaterial)
  }

  const beamY = ROOM_HEIGHT - 1.35
  const beamGeometry = new BoxGeometry(0.38, 0.28, ROOM_DEPTH * 0.82)
  for (const x of [-7.5, -2.5, 2.5, 7.5]) {
    const beam = new Mesh(beamGeometry, beamMaterial)
    beam.position.set(x, beamY, 0)
    group.add(beam)
  }
  trackDispose(geometries, materials, beamGeometry, beamMaterial)

  const tickWindowIntensity: WorkshopShell['tickWindowIntensity'] = () => {}

  const dispose = () => {
    for (const geometry of geometries) geometry.dispose()
    for (const material of materials) material.dispose()
  }

  return { group, windowMaterials: [], woodMaterials, tickWindowIntensity, dispose }
}
