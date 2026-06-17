import {
  BoxGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  PlaneGeometry,
  type Material
} from 'three'
import type { SceneTier } from './detectSceneTier'
import {
  BACK_WALL_Z,
  ROOM_DEPTH,
  ROOM_HEIGHT,
  ROOM_WIDTH,
  SIDE_WALL_X,
  WINDOW_HEIGHT,
  WINDOW_WIDTH,
  WINDOW_Y
} from './stageConstants'
import {
  createMullionMaterial,
  createWindowEmissiveMaterial,
  createWoodWallMaterial
} from './workshopMaterials'

export interface WorkshopShell {
  group: Group
  dispose: () => void
}

const tmpMatrix = new Matrix4()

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
  const woodMaterial = createWoodWallMaterial()
  const windowMaterial = createWindowEmissiveMaterial()
  const geometries = new Set<{ dispose: () => void }>()
  const materials = new Set<Material>()

  // Back wall — dark wood plane spanning the room width.
  const backWallGeometry = new PlaneGeometry(ROOM_WIDTH, ROOM_HEIGHT)
  const backWall = new Mesh(backWallGeometry, woodMaterial)
  backWall.position.set(0, ROOM_HEIGHT / 2 - 1.2, BACK_WALL_Z)
  group.add(backWall)
  trackDispose(geometries, materials, backWallGeometry, woodMaterial)

  if (tier === 'full') {
    const sideWallGeometry = new PlaneGeometry(ROOM_DEPTH, ROOM_HEIGHT)
    const leftWall = new Mesh(sideWallGeometry, woodMaterial)
    leftWall.rotation.y = Math.PI / 2
    leftWall.position.set(-SIDE_WALL_X, ROOM_HEIGHT / 2 - 1.2, 0)
    group.add(leftWall)
    trackDispose(geometries, materials, sideWallGeometry, woodMaterial)

    const rightWallGeometry = new PlaneGeometry(ROOM_DEPTH, ROOM_HEIGHT)
    const rightWall = new Mesh(rightWallGeometry, woodMaterial)
    rightWall.rotation.y = -Math.PI / 2
    rightWall.position.set(SIDE_WALL_X, ROOM_HEIGHT / 2 - 1.2, 0)
    group.add(rightWall)
    trackDispose(geometries, materials, rightWallGeometry, woodMaterial)

    const windowGeometry = new PlaneGeometry(WINDOW_WIDTH, WINDOW_HEIGHT)
    const windowOffsets = [-4.2, 4.2]

    for (const x of windowOffsets) {
      const windowMesh = new Mesh(windowGeometry, windowMaterial)
      windowMesh.position.set(x, WINDOW_Y, BACK_WALL_Z + 0.02)
      group.add(windowMesh)
    }
    trackDispose(geometries, materials, windowGeometry, windowMaterial)

    const mullionMaterial = createMullionMaterial()
    const mullionGeometry = new BoxGeometry(0.08, WINDOW_HEIGHT + 0.2, 0.12)
    const mullionCount = 6
    const mullions = new InstancedMesh(mullionGeometry, mullionMaterial, mullionCount)

    let index = 0
    for (const x of windowOffsets) {
      for (let i = -1; i <= 1; i += 2) {
        tmpMatrix.makeTranslation(x + i * (WINDOW_WIDTH * 0.28), WINDOW_Y, BACK_WALL_Z + 0.06)
        mullions.setMatrixAt(index, tmpMatrix)
        index += 1
      }
      tmpMatrix.makeTranslation(x, WINDOW_Y, BACK_WALL_Z + 0.06)
      mullions.setMatrixAt(index, tmpMatrix)
      index += 1
    }
    mullions.instanceMatrix.needsUpdate = true
    group.add(mullions)
    trackDispose(geometries, materials, mullionGeometry, mullionMaterial)
  } else {
    const windowGeometry = new PlaneGeometry(WINDOW_WIDTH * 1.15, WINDOW_HEIGHT)
    const windowMesh = new Mesh(windowGeometry, windowMaterial)
    windowMesh.position.set(0, WINDOW_Y, BACK_WALL_Z + 0.02)
    group.add(windowMesh)
    trackDispose(geometries, materials, windowGeometry, windowMaterial)
  }

  const dispose = () => {
    for (const geometry of geometries) geometry.dispose()
    for (const material of materials) material.dispose()
  }

  return { group, dispose }
}
