import { Group, Mesh, PlaneGeometry, type Material } from 'three'
import type { SceneTier } from './detectSceneTier'
import { FLOOR_PLANE_D, FLOOR_PLANE_W, FLOOR_SURFACE_Y } from './stageConstants'
import { createFloorMaterial } from './workshopMaterials'

export interface WorkshopFloor {
  group: Group
  mesh: Mesh
  dispose: () => void
}

export function createWorkshopFloor(tier: SceneTier): WorkshopFloor {
  const group = new Group()
  const geometry = new PlaneGeometry(FLOOR_PLANE_W, FLOOR_PLANE_D)
  geometry.rotateX(-Math.PI / 2)

  const material = createFloorMaterial(tier)
  const mesh = new Mesh(geometry, material)
  mesh.position.y = FLOOR_SURFACE_Y
  mesh.renderOrder = 0
  group.add(mesh)

  const dispose = () => {
    geometry.dispose()
    ;(material as Material).dispose()
  }

  return { group, mesh, dispose }
}
