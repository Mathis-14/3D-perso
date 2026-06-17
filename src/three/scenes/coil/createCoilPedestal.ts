import {
  Color,
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Quaternion,
  TorusGeometry,
  Vector3
} from 'three'
import { WORKSHOP_WOOD } from '../../palette'
import {
  BARREL_HEIGHT,
  BARREL_RADIUS,
  BARREL_Y,
  BAND_COUNT,
  BAND_RADIUS,
  BAND_TUBE_R,
  BAND_Y_OFFSETS,
  PLATFORM_LOWER_H,
  PLATFORM_LOWER_R,
  PLATFORM_LOWER_Y,
  PLATFORM_UPPER_H,
  PLATFORM_UPPER_R,
  PLATFORM_UPPER_Y,
  PLATFORM_WOOD_CAP_H,
  PLATFORM_WOOD_CAP_R,
  PLATFORM_WOOD_CAP_Y,
  STAVE_COUNT,
  STAVE_COUNT_LITE
} from './teslaCoilConstants'

export interface CoilPedestal {
  platformGroup: Group
  barrelGroup: Group
  platformMat: MeshPhysicalMaterial
  woodCapMat: MeshStandardMaterial
  barrelWoodMat: MeshPhysicalMaterial
  ironBandMat: MeshPhysicalMaterial
  dispose: () => void
}

export function createCoilPedestal(lite: boolean): CoilPedestal {
  const platformGroup = new Group()
  const barrelGroup = new Group()

  const platformMat = new MeshPhysicalMaterial({
    color: new Color('#1a1c22'),
    metalness: 0.12,
    roughness: 0.72,
    transparent: true,
    opacity: 1
  })
  const woodCapMat = new MeshStandardMaterial({
    color: WORKSHOP_WOOD.clone(),
    roughness: 0.92,
    metalness: 0.02,
    transparent: true,
    opacity: 1
  })
  const barrelWoodMat = new MeshPhysicalMaterial({
    color: new Color('#3d2a1a'),
    metalness: 0,
    roughness: 0.82,
    transparent: true,
    opacity: 1
  })
  const ironBandMat = new MeshPhysicalMaterial({
    color: new Color('#2a2d32'),
    metalness: 0.95,
    roughness: 0.55,
    transparent: true,
    opacity: 1
  })

  let platformLowerGeom: CylinderGeometry | null = null
  const platformUpperGeom = new CylinderGeometry(
    PLATFORM_UPPER_R,
    PLATFORM_UPPER_R,
    PLATFORM_UPPER_H,
    64
  )
  const woodCapGeom = new CylinderGeometry(
    PLATFORM_WOOD_CAP_R,
    PLATFORM_WOOD_CAP_R,
    PLATFORM_WOOD_CAP_H,
    64
  )

  if (!lite) {
    platformLowerGeom = new CylinderGeometry(
      PLATFORM_LOWER_R,
      PLATFORM_LOWER_R,
      PLATFORM_LOWER_H,
      64
    )
    const platformLower = new Mesh(platformLowerGeom, platformMat)
    platformLower.position.y = PLATFORM_LOWER_Y
    platformGroup.add(platformLower)
  }

  const platformUpper = new Mesh(platformUpperGeom, platformMat)
  platformUpper.position.y = PLATFORM_UPPER_Y
  platformGroup.add(platformUpper)

  const woodCap = new Mesh(woodCapGeom, woodCapMat)
  woodCap.position.y = PLATFORM_WOOD_CAP_Y
  platformGroup.add(woodCap)

  const staveCount = lite ? STAVE_COUNT_LITE : STAVE_COUNT
  const staveGeom = new CylinderGeometry(
    BARREL_RADIUS,
    BARREL_RADIUS,
    BARREL_HEIGHT,
    16,
    1,
    false,
    0,
    Math.PI / 2
  )
  for (let i = 0; i < staveCount; i += 1) {
    const stave = new Mesh(staveGeom, barrelWoodMat)
    stave.position.y = BARREL_Y
    stave.rotation.y = (i / staveCount) * Math.PI * 2
    barrelGroup.add(stave)
  }

  const bandGeom = new TorusGeometry(BAND_RADIUS, BAND_TUBE_R, 8, 64)
  const bands = new InstancedMesh(bandGeom, ironBandMat, BAND_COUNT)
  const m = new Matrix4()
  const q = new Quaternion()
  const s = new Vector3(1, 1, 1)
  for (let i = 0; i < BAND_COUNT; i += 1) {
    m.compose(new Vector3(0, BARREL_Y + (BAND_Y_OFFSETS[i] ?? 0), 0), q, s)
    bands.setMatrixAt(i, m)
  }
  bands.instanceMatrix.needsUpdate = true
  barrelGroup.add(bands)

  const dispose = () => {
    platformLowerGeom?.dispose()
    platformUpperGeom.dispose()
    woodCapGeom.dispose()
    staveGeom.dispose()
    bandGeom.dispose()
    platformMat.dispose()
    woodCapMat.dispose()
    barrelWoodMat.dispose()
    ironBandMat.dispose()
  }

  return { platformGroup, barrelGroup, platformMat, woodCapMat, barrelWoodMat, ironBandMat, dispose }
}
