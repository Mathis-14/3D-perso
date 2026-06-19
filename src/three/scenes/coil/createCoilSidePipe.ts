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
  pipeMat: MeshPhysicalMaterial
  valveMat: MeshPhysicalMaterial
  dispose: () => void
}

/** Industrial pipe + valve silhouette on base (ref step-01 left fitting). */
export function createCoilSidePipe(lite: boolean, copperMat?: MeshPhysicalMaterial): CoilSidePipe {
  const group = new Group()

  const pipeMat =
    copperMat?.clone() ??
    new MeshPhysicalMaterial({
      color: new Color('#c88848'),
      metalness: 1.0,
      roughness: 0.22,
      transparent: true,
      opacity: 1,
      envMapIntensity: 1.05
    })
  const valveMat =
    copperMat?.clone() ??
    new MeshPhysicalMaterial({
      color: new Color('#d09858'),
      metalness: 1.0,
      roughness: 0.16,
      transparent: true,
      opacity: 1,
      envMapIntensity: 1.08
    })
  if (copperMat) {
    valveMat.roughness = 0.16
    valveMat.envMapIntensity = 1.08
  }

  if (lite) {
    return {
      group,
      pipeMat,
      valveMat,
      dispose: () => {
        if (!copperMat) {
          pipeMat.dispose()
          valveMat.dispose()
        }
      }
    }
  }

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
    if (!copperMat) {
      pipeMat.dispose()
      valveMat.dispose()
    }
  }

  return { group, pipeMat, valveMat, dispose }
}
