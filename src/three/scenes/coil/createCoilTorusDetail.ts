import {
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector3
} from 'three'
import { TOP_PLATE_Y, TORUS_RIM_RADIUS, TORUS_TUBE_RADIUS, TORUS_Y } from './teslaCoilConstants'

export interface CoilTorusDetail {
  group: Group
  dispose: () => void
}

/** Torus seam rivets + brass groove rings for ref-faithful top terminal read. */
export function createCoilTorusDetail(
  torusMat: MeshPhysicalMaterial,
  platformMat: MeshPhysicalMaterial
): CoilTorusDetail {
  const group = new Group()

  const rivetGeom = new SphereGeometry(0.012, 8, 6)
  const rivetCount = 24
  const rivets = new InstancedMesh(rivetGeom, platformMat, rivetCount)
  const m = new Matrix4()
  const q = new Quaternion()
  const s = new Vector3(1, 1, 1)
  for (let i = 0; i < rivetCount; i += 1) {
    const a = (i / rivetCount) * Math.PI * 2
    m.compose(
      new Vector3(Math.cos(a) * TORUS_RIM_RADIUS, TORUS_Y, Math.sin(a) * TORUS_RIM_RADIUS),
      q,
      s
    )
    rivets.setMatrixAt(i, m)
  }
  rivets.instanceMatrix.needsUpdate = true
  group.add(rivets)

  const grooveGeom = new TorusGeometry(TORUS_RIM_RADIUS, TORUS_TUBE_RADIUS * 0.08, 8, 96)
  for (const offset of [-0.06, 0.06]) {
    const groove = new Mesh(grooveGeom, torusMat)
    groove.rotation.x = Math.PI / 2
    groove.position.y = TORUS_Y + offset
    groove.scale.setScalar(1.02)
    group.add(groove)
  }

  const plateRivetGeom = new SphereGeometry(0.009, 6, 4)
  const plateRivets = new InstancedMesh(plateRivetGeom, platformMat, 12)
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2
    m.compose(
      new Vector3(Math.cos(a) * 0.28, TOP_PLATE_Y, Math.sin(a) * 0.28),
      q,
      s
    )
    plateRivets.setMatrixAt(i, m)
  }
  plateRivets.instanceMatrix.needsUpdate = true
  group.add(plateRivets)

  const dispose = () => {
    rivetGeom.dispose()
    grooveGeom.dispose()
    plateRivetGeom.dispose()
  }

  return { group, dispose }
}
