import { Group } from 'three'
import type { ScrollState } from '../../core/Loop'
import type { SceneTier } from './detectSceneTier'
import { createWorkshopFloor } from './WorkshopFloor'
import { createWorkshopLighting } from './WorkshopLighting'
import { createWorkshopProps } from './WorkshopProps'
import { createWorkshopShell } from './WorkshopShell'

export interface WorkshopEnvironment {
  group: Group
  tier: SceneTier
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

  const tick: WorkshopEnvironment['tick'] = (time, scroll, reducedMotion) => {
    shell.tickWindowIntensity(time, scroll, reducedMotion)
    lighting.tick(time, scroll, reducedMotion)
  }

  const dispose = () => {
    shell.dispose()
    floor.dispose()
    props.dispose()
    lighting.dispose()
  }

  return { group, tier, tick, dispose }
}
