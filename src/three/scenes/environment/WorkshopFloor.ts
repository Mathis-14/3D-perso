import {
  Group,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  RingGeometry,
  ShaderMaterial,
  type Material
} from 'three'
import type { ScrollState } from '../../core/Loop'
import type { SceneTier } from './detectSceneTier'
import {
  FLOOR_PLANE_D,
  FLOOR_PLANE_W,
  FLOOR_SURFACE_Y,
  PLATFORM_CLEAR_RADIUS
} from './stageConstants'
import {
  computeFloorPhaseUniforms,
  createFloorMaterial,
  createPlatformLipMaterial
} from './workshopMaterials'

export interface WorkshopFloor {
  group: Group
  mesh: Mesh
  floorMaterial: ShaderMaterial | MeshStandardMaterial
  tick: (scroll: ScrollState) => void
  dispose: () => void
}

export function createWorkshopFloor(tier: SceneTier): WorkshopFloor {
  const group = new Group()
  const geometry = new PlaneGeometry(FLOOR_PLANE_W, FLOOR_PLANE_D)
  geometry.rotateX(-Math.PI / 2)

  const material = createFloorMaterial(tier)
  const mesh = new Mesh(geometry, material)
  mesh.position.y = FLOOR_SURFACE_Y
  mesh.renderOrder = 1
  group.add(mesh)

  const disposables: Array<{ dispose: () => void }> = [geometry, material as Material]

  if (tier === 'full') {
    const lipMaterial = createPlatformLipMaterial()
    const lipOuter = PLATFORM_CLEAR_RADIUS + 0.22
    const lipGeom = new RingGeometry(PLATFORM_CLEAR_RADIUS, lipOuter, 64)
    lipGeom.rotateX(-Math.PI / 2)
    const lip = new Mesh(lipGeom, lipMaterial)
    lip.position.y = FLOOR_SURFACE_Y + 0.028
    lip.renderOrder = 2
    group.add(lip)
    disposables.push(lipGeom, lipMaterial)

    const stepGeom = new RingGeometry(PLATFORM_CLEAR_RADIUS * 0.72, PLATFORM_CLEAR_RADIUS * 0.98, 48)
    stepGeom.rotateX(-Math.PI / 2)
    const step = new Mesh(stepGeom, lipMaterial)
    step.position.y = FLOOR_SURFACE_Y + 0.018
    step.renderOrder = 2
    group.add(step)
    disposables.push(stepGeom)
  }

  const tick: WorkshopFloor['tick'] = (scroll) => {
    if (!(material instanceof ShaderMaterial)) return
    const { signal, reveal } = computeFloorPhaseUniforms(scroll)
    material.uniforms.uSignal!.value = signal
    material.uniforms.uReveal!.value = reveal
  }

  const dispose = () => {
    for (const item of disposables) item.dispose()
  }

  return { group, mesh, floorMaterial: material, tick, dispose }
}
