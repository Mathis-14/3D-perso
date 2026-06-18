import { DirectionalLight, Group, PointLight } from 'three'
import { PRACTICAL_WARM, WINDOW_LIGHT } from '../../palette'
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
  const propRimLights: PointLight[] = []

  const windowXs = tier === 'full' ? [-4.2, 4.2] : [0]
  const liteScale = tier === 'lite' ? 0.65 : 1

  if (tier === 'full') {
    const leftWindow = new DirectionalLight(WINDOW_LIGHT, 0.88)
    leftWindow.position.set(-4.2, WINDOW_Y, BACK_WALL_Z - 1.5)
    group.add(leftWindow)
    lights.push(leftWindow)

    const rightWindow = new DirectionalLight(WINDOW_LIGHT, 0.88)
    rightWindow.position.set(4.2, WINDOW_Y, BACK_WALL_Z - 1.5)
    group.add(rightWindow)
    lights.push(rightWindow)

    for (const x of [-3.2, 3.2]) {
      const propRim = new PointLight(PRACTICAL_WARM, 0.22, 5.5)
      propRim.position.set(x, 1.6, 4.4)
      group.add(propRim)
      propRimLights.push(propRim)
    }
  } else {
    const centerWindow = new DirectionalLight(WINDOW_LIGHT, 0.32)
    centerWindow.position.set(0, WINDOW_Y, BACK_WALL_Z - 1.5)
    group.add(centerWindow)
    lights.push(centerWindow)

    const propRim = new PointLight(PRACTICAL_WARM, 0.22 * liteScale, 5.5)
    propRim.position.set(-3.2, 1.6, 4.4)
    group.add(propRim)
    propRimLights.push(propRim)
  }

  for (const x of windowXs) {
    const windowPoint = new PointLight(WINDOW_LIGHT, 0.52, 16)
    windowPoint.position.set(x, WINDOW_Y, BACK_WALL_Z + 0.8)
    group.add(windowPoint)
    pointLights.push(windowPoint)
  }

  const baseIntensity = tier === 'full' ? 0.88 : 0.52

  const tick: WorkshopLighting['tick'] = (time, scroll, reducedMotion) => {
    const windowBoost = Math.max(scroll.signal, scroll.manualCharge * 0.6)
    const flicker = reducedMotion ? 1 : 0.92 + 0.08 * Math.sin(time * 1.7)
    const intensity = (baseIntensity + windowBoost * 0.22) * flicker * liteScale

    for (const light of lights) {
      light.intensity = intensity
    }
    const pointIntensity = (0.52 + windowBoost * 0.12) * flicker * liteScale
    for (const light of pointLights) {
      light.intensity = pointIntensity
    }

    const propRimFade = Math.max(0, 1 - scroll.signal / 0.15)
    const propRimIntensity = 0.22 * propRimFade * liteScale
    for (const light of propRimLights) {
      light.intensity = propRimIntensity
    }
  }

  const dispose = () => {
    for (const light of lights) {
      light.dispose()
    }
    for (const light of pointLights) {
      light.dispose()
    }
    for (const light of propRimLights) {
      light.dispose()
    }
  }

  return { group, tick, dispose }
}
