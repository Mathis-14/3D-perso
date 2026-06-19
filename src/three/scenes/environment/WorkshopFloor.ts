import { Group, Mesh, PlaneGeometry, ShaderMaterial, type Material } from 'three'
import type { ScrollState } from '../../core/Loop'
import type { SceneTier } from './detectSceneTier'
import { FLOOR_PLANE_D, FLOOR_PLANE_W, FLOOR_SURFACE_Y } from './stageConstants'
import { computeFloorPhaseUniforms, createFloorMaterial } from './workshopMaterials'

export interface WorkshopFloor {
  group: Group
  mesh: Mesh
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

  const tick: WorkshopFloor['tick'] = (scroll) => {
    if (!(material instanceof ShaderMaterial)) return
    const { signal, reveal } = computeFloorPhaseUniforms(scroll)
    material.uniforms.uSignal!.value = signal
    material.uniforms.uReveal!.value = reveal
  }

  const dispose = () => {
    geometry.dispose()
    ;(material as Material).dispose()
  }

  return { group, mesh, tick, dispose }
}
