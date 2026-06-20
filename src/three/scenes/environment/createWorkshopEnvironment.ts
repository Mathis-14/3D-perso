import { Group, ShaderMaterial } from 'three'
import type { ScrollState } from '../../core/Loop'
import type { SceneTier } from './detectSceneTier'
import {
  applyWorkshopSurfaceMaps,
  type WorkshopSurfaceMapSet
} from './createWorkshopSurfaceMaps'
import { createWorkshopFloor } from './WorkshopFloor'
import { createWorkshopLighting } from './WorkshopLighting'
import { createWorkshopProps } from './WorkshopProps'
import { createWorkshopShell } from './WorkshopShell'

export interface WorkshopEnvironment {
  group: Group
  tier: SceneTier
  applyWorkshopSurfaceMaps: (maps: WorkshopSurfaceMapSet) => void
  tick: (time: number, scroll: ScrollState, reducedMotion: boolean) => void
  dispose: () => void
}

export function createWorkshopEnvironment(tier: SceneTier): WorkshopEnvironment {
  const group = new Group()
  const shell = createWorkshopShell(tier)
  const floor = createWorkshopFloor(tier)
  const props = createWorkshopProps(tier)
  const lighting = createWorkshopLighting(tier)

  group.add(shell.group)
  group.add(floor.group)
  group.add(props.group)
  group.add(lighting.group)

  let workshopMaps: WorkshopSurfaceMapSet | null = null

  const applyWorkshopSurfaceMapsImpl: WorkshopEnvironment['applyWorkshopSurfaceMaps'] = (maps) => {
    workshopMaps?.dispose()
    workshopMaps = maps
    applyWorkshopSurfaceMaps(maps, {
      brickMaterials: [shell.woodMaterials[0]!],
      beamMaterials: [shell.woodMaterials[1]!],
      crateMaterials: props.crateMaterials,
      depthCrateMaterials: props.depthCrateMaterials,
      floorMaterial:
        floor.floorMaterial instanceof ShaderMaterial ? floor.floorMaterial : undefined
    })
  }

  const tick: WorkshopEnvironment['tick'] = (time, scroll, reducedMotion) => {
    shell.tickWindowIntensity(time, scroll, reducedMotion)
    lighting.tick(time, scroll, reducedMotion)
    floor.tick(scroll)
    props.tick(scroll)
  }

  const dispose = () => {
    workshopMaps?.dispose()
    shell.dispose()
    floor.dispose()
    props.dispose()
    lighting.dispose()
  }

  return {
    group,
    tier,
    applyWorkshopSurfaceMaps: applyWorkshopSurfaceMapsImpl,
    tick,
    dispose
  }
}
