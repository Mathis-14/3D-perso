import {
  Color,
  CylinderGeometry,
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
import {
  FINIAL_SPHERE_R,
  PLATFORM_UPPER_Y,
  POST_COUNT,
  POST_COUNT_LITE,
  POST_H,
  POST_R,
  RAIL_TUBE_R,
  RAIL_Y,
  RAILING_RADIUS
} from './teslaCoilConstants'

export interface WorkshopRailing {
  railingGroup: Group
  railingMat: MeshPhysicalMaterial
  dispose: () => void
}

/** Dark brass/iron railing — decoupled from copper (coil-realism-v1). */
export function createWorkshopRailing(
  lite: boolean,
  steelMat?: MeshPhysicalMaterial
): WorkshopRailing {
  const railingGroup = new Group()
  const postCount = lite ? POST_COUNT_LITE : POST_COUNT

  const railingMat =
    steelMat?.clone() ??
    new MeshPhysicalMaterial({
      color: new Color('#4a3c30'),
      metalness: 1.0,
      roughness: 0.55,
      clearcoat: 0.06,
      clearcoatRoughness: 0.35,
      transparent: true,
      opacity: 1,
      envMapIntensity: 0.85
    })
  if (steelMat) {
    railingMat.color.set('#4a3c30')
    railingMat.roughness = 0.55
    railingMat.metalness = 1.0
    railingMat.envMapIntensity = 0.85
  }

  const postGeom = new CylinderGeometry(POST_R, POST_R, POST_H, 6)
  const posts = new InstancedMesh(postGeom, railingMat, postCount)
  const m = new Matrix4()
  const q = new Quaternion()
  const s = new Vector3(1, 1, 1)
  const postCenterY = PLATFORM_UPPER_Y + POST_H / 2
  for (let i = 0; i < postCount; i += 1) {
    const a = (i / postCount) * Math.PI * 2
    m.compose(
      new Vector3(Math.cos(a) * RAILING_RADIUS, postCenterY, Math.sin(a) * RAILING_RADIUS),
      q,
      s
    )
    posts.setMatrixAt(i, m)
  }
  posts.instanceMatrix.needsUpdate = true
  railingGroup.add(posts)

  const railGeom = new TorusGeometry(RAILING_RADIUS, RAIL_TUBE_R, 8, 96)
  const rail = new Mesh(railGeom, railingMat)
  rail.rotation.x = Math.PI / 2
  rail.position.y = RAIL_Y
  railingGroup.add(rail)

  const finialGeom = new SphereGeometry(FINIAL_SPHERE_R, 8, 6)
  const finials = new InstancedMesh(finialGeom, railingMat, postCount)
  for (let i = 0; i < postCount; i += 1) {
    const a = (i / postCount) * Math.PI * 2
    m.compose(
      new Vector3(Math.cos(a) * RAILING_RADIUS, RAIL_Y, Math.sin(a) * RAILING_RADIUS),
      q,
      s
    )
    finials.setMatrixAt(i, m)
  }
  finials.instanceMatrix.needsUpdate = true
  railingGroup.add(finials)

  const dispose = () => {
    postGeom.dispose()
    railGeom.dispose()
    finialGeom.dispose()
    if (!steelMat) railingMat.dispose()
  }

  return { railingGroup, railingMat, dispose }
}
