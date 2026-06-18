import {
  Color,
  CylinderGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  SphereGeometry
} from 'three'
import { BARREL_Y, PLATFORM_UPPER_Y } from './teslaCoilConstants'

export interface CoilSidePipe {
  group: Group
  dispose: () => void
}

/** Industrial pipe + valve silhouette on base (ref step-01 left fitting). */
export function createCoilSidePipe(lite: boolean): CoilSidePipe {
  const group = new Group()
  if (lite) {
    return { group, dispose: () => undefined }
  }

  const pipeMat = new MeshPhysicalMaterial({
    color: new Color('#2a2824'),
    metalness: 0.92,
    roughness: 0.48,
    transparent: true,
    opacity: 1
  })
  const valveMat = new MeshPhysicalMaterial({
    color: new Color('#3a3630'),
    metalness: 0.88,
    roughness: 0.42,
    transparent: true,
    opacity: 1
  })

  const runGeom = new CylinderGeometry(0.045, 0.045, 0.55, 12)
  const run = new Mesh(runGeom, pipeMat)
  run.rotation.z = Math.PI / 2
  run.position.set(-0.72, PLATFORM_UPPER_Y + 0.12, 0.35)
  group.add(run)

  const elbowGeom = new CylinderGeometry(0.038, 0.038, 0.18, 10)
  const elbow = new Mesh(elbowGeom, pipeMat)
  elbow.position.set(-0.42, PLATFORM_UPPER_Y + 0.22, 0.35)
  group.add(elbow)

  const valveGeom = new SphereGeometry(0.065, 12, 10)
  const valve = new Mesh(valveGeom, valveMat)
  valve.position.set(-0.38, BARREL_Y - 0.05, 0.35)
  group.add(valve)

  const flangeGeom = new CylinderGeometry(0.07, 0.07, 0.03, 12)
  const flange = new Mesh(flangeGeom, pipeMat)
  flange.position.set(-0.95, PLATFORM_UPPER_Y + 0.12, 0.35)
  group.add(flange)

  const dispose = () => {
    runGeom.dispose()
    elbowGeom.dispose()
    valveGeom.dispose()
    flangeGeom.dispose()
    pipeMat.dispose()
    valveMat.dispose()
  }

  return { group, dispose }
}
