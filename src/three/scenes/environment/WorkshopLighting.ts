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
    const leftWindow = new DirectionalLight(WINDOW_LIGHT, 0.52)
    leftWindow.position.set(-4.2, 3.2, BACK_WALL_Z - 1.5)
    group.add(leftWindow)
    lights.push(leftWindow)

    const rightWindow = new DirectionalLight(WINDOW_LIGHT, 0.52)
    rightWindow.position.set(4.2, 3.2, BACK_WALL_Z - 1.5)
    group.add(rightWindow)
    lights.push(rightWindow)
  } else {
    const centerWindow = new DirectionalLight(WINDOW_LIGHT, 0.32)
    centerWindow.position.set(0, 3.2, BACK_WALL_Z - 1.5)
    group.add(centerWindow)
    lights.push(centerWindow)
  }

  const baseIntensity = tier === 'full' ? 0.52 : 0.32

  const tick: WorkshopLighting['tick'] = (time, scroll, reducedMotion) => {
    const windowBoost = Math.max(scroll.signal, scroll.manualCharge * 0.6)
    const flicker = reducedMotion ? 1 : 0.92 + 0.08 * Math.sin(time * 1.7)
    const intensity = baseIntensity * (0.6 + windowBoost * 0.4) * flicker

    for (const light of lights) {
      light.intensity = intensity
    }
  }

  const dispose = () => {
    for (const light of lights) {
      light.dispose()
    }
  }

  return { group, tick, dispose }
}
