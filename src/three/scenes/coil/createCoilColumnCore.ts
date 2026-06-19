import { CylinderGeometry, Group, Mesh, MeshPhysicalMaterial } from 'three'
import { COIL_CORE_Y, COIL_HEIGHT, COIL_INNER_RADIUS } from './teslaCoilConstants'

export interface CoilColumnCore {
  group: Group
  dispose: () => void
}

/** Dark insulation column — thin inner read; copper bands sit outside and stay visible. */
export function createCoilColumnCore(insulationMat: MeshPhysicalMaterial): CoilColumnCore {
  const group = new Group()

  const innerGeom = new CylinderGeometry(COIL_INNER_RADIUS, COIL_INNER_RADIUS, COIL_HEIGHT, 32)
  const inner = new Mesh(innerGeom, insulationMat)
  inner.position.y = COIL_CORE_Y
  group.add(inner)

  const dispose = () => {
    innerGeom.dispose()
  }

  return { group, dispose }
}
