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

  const stripGeom = new CylinderGeometry(
    COIL_INNER_RADIUS + 0.012,
    COIL_INNER_RADIUS + 0.012,
    COIL_HEIGHT * 0.96,
    8,
    1,
    false,
    0,
    Math.PI / 8
  )
  for (let i = 0; i < 4; i += 1) {
    const strip = new Mesh(stripGeom, insulationMat)
    strip.position.y = COIL_CORE_Y
    strip.rotation.y = (i / 4) * Math.PI * 2
    group.add(strip)
  }

  const dispose = () => {
    innerGeom.dispose()
    stripGeom.dispose()
  }

  return { group, dispose }
}
