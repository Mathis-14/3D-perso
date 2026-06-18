import { DirectionalLight, Group, PointLight } from 'three'
import { WINDOW_LIGHT } from '../../palette'
import type { ScrollState } from '../../core/Loop'
import type { SceneTier } from './detectSceneTier'
import { BACK_WALL_Z, WINDOW_Y } from './stageConstants'

export interface WorkshopLighting {
  group: Group
  tick: (time: number, scroll: ScrollState, reducedMotion: boolean) => void
  dispose: () => void
}

export function createWorkshopLighting(tier: SceneTier): WorkshopLighting {
  const group = new Group()
  const lights: DirectionalLight[] = []
  const pointLights: PointLight[] = []

  const windowXs = tier === 'full' ? [-4.2, 4.2] : [0]

  if (tier === 'full') {
    const leftWindow = new DirectionalLight(WINDOW_LIGHT, 0.78)
    leftWindow.position.set(-4.2, WINDOW_Y, BACK_WALL_Z - 1.5)
    group.add(leftWindow)
    lights.push(leftWindow)

    const rightWindow = new DirectionalLight(WINDOW_LIGHT, 0.78)
    rightWindow.position.set(4.2, WINDOW_Y, BACK_WALL_Z - 1.5)
    group.add(rightWindow)
    lights.push(rightWindow)
  } else {
    const centerWindow = new DirectionalLight(WINDOW_LIGHT, 0.32)
    centerWindow.position.set(0, WINDOW_Y, BACK_WALL_Z - 1.5)
    group.add(centerWindow)
    lights.push(centerWindow)
  }

  for (const x of windowXs) {
    const windowPoint = new PointLight(WINDOW_LIGHT, 0.45, 14)
    windowPoint.position.set(x, WINDOW_Y, BACK_WALL_Z + 0.8)
    group.add(windowPoint)
    pointLights.push(windowPoint)
  }

  const baseIntensity = tier === 'full' ? 0.78 : 0.52

  const tick: WorkshopLighting['tick'] = (time, scroll, reducedMotion) => {
    const windowBoost = Math.max(scroll.signal, scroll.manualCharge * 0.6)
    const flicker = reducedMotion ? 1 : 0.92 + 0.08 * Math.sin(time * 1.7)
    const intensity = (baseIntensity + windowBoost * 0.22) * flicker

    for (const light of lights) {
      light.intensity = intensity
    }
    const pointIntensity = 0.45 + windowBoost * 0.12
    for (const light of pointLights) {
      light.intensity = pointIntensity * flicker
    }
  }

  const dispose = () => {
    for (const light of lights) {
      light.dispose()
    }
    for (const light of pointLights) {
      light.dispose()
    }
  }

  return { group, tick, dispose }
}
