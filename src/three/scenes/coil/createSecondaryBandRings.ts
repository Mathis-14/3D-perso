import {
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  Quaternion,
  RingGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector3
} from 'three'
import {
  BAND_GAP_INNER_R,
  BAND_GAP_OUTER_R,
  BAND_MAJOR_R,
  BAND_SEGMENTS,
  BAND_SEGMENTS_LITE,
  SECONDARY_BAND_TUBE_R,
  LITE_BAND_INDICES,
  RING_OUTER_R,
  RIVET_RADIUS,
  RIVET_Y_OFFSET,
  RIVETS_PER_BAND,
  SECONDARY_RING_Y
} from './teslaCoilConstants'

export interface SecondaryBandRings {
  bandStackGroup: Group
  dispose: () => void
}

function activeBandIndices(lite: boolean): number[] {
  if (!lite) return SECONDARY_RING_Y.map((_, i) => i)
  return [...LITE_BAND_INDICES]
}

export function createSecondaryBandRings(
  copperMat: MeshPhysicalMaterial,
  lite: boolean
): SecondaryBandRings {
  const bandStackGroup = new Group()
  const indices = activeBandIndices(lite)
  const segments = lite ? BAND_SEGMENTS_LITE : BAND_SEGMENTS

  const bandGeom = new TorusGeometry(
    BAND_MAJOR_R,
    SECONDARY_BAND_TUBE_R,
    Math.max(8, Math.floor(segments / 6)),
    segments
  )
  const gapGeom = new RingGeometry(BAND_GAP_INNER_R, BAND_GAP_OUTER_R, segments)

  const insulationMat = new MeshPhysicalMaterial({
    color: new Color('#070504'),
    metalness: 0,
    roughness: 0.78,
    transparent: true,
    opacity: 1
  })

  for (const i of indices) {
    const band = new Mesh(bandGeom, copperMat)
    band.rotation.x = Math.PI / 2
    band.position.y = SECONDARY_RING_Y[i]!
    bandStackGroup.add(band)
  }

  const rivetMat = new MeshPhysicalMaterial({
    color: new Color('#4a4038'),
    metalness: 0.75,
    roughness: 0.45,
    transparent: true,
    opacity: 1
  })

  for (let j = 0; j < indices.length - 1; j += 1) {
    const ya = SECONDARY_RING_Y[indices[j]!]!
    const yb = SECONDARY_RING_Y[indices[j + 1]!]!
    const gap = new Mesh(gapGeom, insulationMat)
    gap.rotation.x = Math.PI / 2
    gap.position.y = (ya + yb) / 2
    bandStackGroup.add(gap)
  }

  const rivetGeom = new SphereGeometry(RIVET_RADIUS, 6, 4)
  const rivetCount = indices.length * RIVETS_PER_BAND
  const rivets = new InstancedMesh(rivetGeom, rivetMat, rivetCount)
  const m = new Matrix4()
  const q = new Quaternion()
  const s = new Vector3(1, 1, 1)
  let rivetIdx = 0
  for (const i of indices) {
    const y = SECONDARY_RING_Y[i]! + RIVET_Y_OFFSET
    for (let r = 0; r < RIVETS_PER_BAND; r += 1) {
      const a = (r / RIVETS_PER_BAND) * Math.PI * 2
      m.compose(
        new Vector3(Math.cos(a) * RING_OUTER_R, y, Math.sin(a) * RING_OUTER_R),
        q,
        s
      )
      rivets.setMatrixAt(rivetIdx, m)
      rivetIdx += 1
    }
  }
  rivets.instanceMatrix.needsUpdate = true
  bandStackGroup.add(rivets)

  const dispose = () => {
    bandGeom.dispose()
    gapGeom.dispose()
    rivetGeom.dispose()
    insulationMat.dispose()
    rivetMat.dispose()
  }

  return { bandStackGroup, dispose }
}
