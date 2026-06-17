import { DirectionalLight, Group } from 'three'
import { WINDOW_LIGHT } from '../../palette'
import type { ScrollState } from '../../core/Loop'
import type { SceneTier } from './detectSceneTier'
import { BACK_WALL_Z } from './stageConstants'

export interface WorkshopLighting {
  group: Group
  tick: (time: number, scroll: ScrollState, reducedMotion: boolean) => void
  dispose: () => void
}

export function createWorkshopLighting(tier: SceneTier): WorkshopLighting {
  const group = new Group()
  const lights: DirectionalLight[] = []

  if (tier === 'full') {
    const leftWindow = new DirectionalLight(WINDOW_LIGHT, 0.35)
    leftWindow.position.set(-4.2, 3.2, BACK_WALL_Z - 1.5)
    group.add(leftWindow)
    lights.push(leftWindow)

    const rightWindow = new DirectionalLight(WINDOW_LIGHT, 0.35)
    rightWindow.position.set(4.2, 3.2, BACK_WALL_Z - 1.5)
    group.add(rightWindow)
    lights.push(rightWindow)
  } else {
    const centerWindow = new DirectionalLight(WINDOW_LIGHT, 0.2)
    centerWindow.position.set(0, 3.2, BACK_WALL_Z - 1.5)
    group.add(centerWindow)
    lights.push(centerWindow)
  }

  const tick: WorkshopLighting['tick'] = (time, _scroll, reducedMotion) => {
    if (tier === 'lite' || reducedMotion) {
      for (const light of lights) {
        light.intensity = tier === 'full' ? 0.35 : 0.2
      }
      return
    }

    const flicker = 0.92 + 0.08 * Math.sin(time * 1.7)
    for (const light of lights) {
      light.intensity = 0.35 * flicker
    }
  }

  const dispose = () => {
    for (const light of lights) {
      light.dispose()
    }
  }

  return { group, tick, dispose }
}
