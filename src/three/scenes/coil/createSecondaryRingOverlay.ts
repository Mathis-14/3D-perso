import { Group, Mesh, MeshPhysicalMaterial, TorusGeometry } from 'three'
import {
  RING_COUNT,
  RING_COUNT_LITE,
  RING_OUTER_R,
  RING_TUBE_R,
  SECONDARY_RING_Y
} from './teslaCoilConstants'

export interface SecondaryRingOverlay {
  ringStackGroup: Group
  dispose: () => void
}

export function createSecondaryRingOverlay(
  copperMat: MeshPhysicalMaterial,
  lite: boolean
): SecondaryRingOverlay {
  const ringStackGroup = new Group()
  const ringCount = lite ? RING_COUNT_LITE : RING_COUNT
  const ringGeom = new TorusGeometry(RING_OUTER_R, RING_TUBE_R, 12, 64)

  for (let i = 0; i < ringCount; i += 1) {
    const ring = new Mesh(ringGeom, copperMat)
    ring.rotation.x = Math.PI / 2
    ring.position.y = SECONDARY_RING_Y[i] ?? SECONDARY_RING_Y[SECONDARY_RING_Y.length - 1]!
    ringStackGroup.add(ring)
  }

  const dispose = () => {
    ringGeom.dispose()
  }

  return { ringStackGroup, dispose }
}
