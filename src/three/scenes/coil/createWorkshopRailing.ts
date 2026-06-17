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

export function createWorkshopRailing(lite: boolean, copperMat?: MeshPhysicalMaterial): WorkshopRailing {
  const railingGroup = new Group()
  const postCount = lite ? POST_COUNT_LITE : POST_COUNT

  const railingMat =
    copperMat?.clone() ??
    new MeshPhysicalMaterial({
      color: new Color('#b87333'),
      metalness: 1.0,
      roughness: 0.32,
      clearcoat: 0.2,
      clearcoatRoughness: 0.25,
      transparent: true,
      opacity: 1
    })
  if (copperMat) {
    railingMat.color.set('#b87333')
    railingMat.roughness = 0.32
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
    if (!copperMat) railingMat.dispose()
  }

  return { railingGroup, railingMat, dispose }
}
