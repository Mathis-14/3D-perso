import { DirectionalLight, Group, PointLight } from 'three'
import { ACCENT_ARC, PRACTICAL_WARM, WINDOW_LIGHT } from '../../palette'
import type { ScrollState } from '../../core/Loop'
import type { SceneTier } from './detectSceneTier'
import { BACK_WALL_Z, WINDOW_Y } from './stageConstants'
import { computeWindowBoost } from './workshopMaterials'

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
  let propFill: DirectionalLight | null = null

  const windowXs = tier === 'full' ? [-4.2, 4.2] : [0]
  const liteScale = tier === 'lite' ? 0.65 : 1

  const platformSpill = new PointLight(ACCENT_ARC, 0, 8, 2)
  platformSpill.position.set(0, 0.2, 0)
  group.add(platformSpill)

  if (tier === 'full') {
    const leftWindow = new DirectionalLight(WINDOW_LIGHT, 0.88)
    leftWindow.position.set(-4.2, WINDOW_Y, BACK_WALL_Z - 1.5)
    group.add(leftWindow)
    lights.push(leftWindow)

    const rightWindow = new DirectionalLight(WINDOW_LIGHT, 0.88)
    rightWindow.position.set(4.2, WINDOW_Y, BACK_WALL_Z - 1.5)
    group.add(rightWindow)
    lights.push(rightWindow)

    const leftRim = new PointLight(PRACTICAL_WARM, 0.38, 5.5)
    leftRim.position.set(-3.5, 1.8, 2.0)
    group.add(leftRim)
    propRimLights.push(leftRim)

    const rightRim = new PointLight(PRACTICAL_WARM, 0.32, 5.5)
    rightRim.position.set(3.5, 1.8, 2.0)
    group.add(rightRim)
    propRimLights.push(rightRim)

    propFill = new DirectionalLight(PRACTICAL_WARM, 0.18)
    propFill.position.set(-2.0, 2.4, 5.5)
    group.add(propFill)
  } else {
    const centerWindow = new DirectionalLight(WINDOW_LIGHT, 0.32)
    centerWindow.position.set(0, WINDOW_Y, BACK_WALL_Z - 1.5)
    group.add(centerWindow)
    lights.push(centerWindow)

    const propRim = new PointLight(PRACTICAL_WARM, 0.28 * liteScale, 4.2)
    propRim.position.set(-3.0, 1.45, 3.7)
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
    const windowBoost = computeWindowBoost(scroll)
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
    const rimIntensities = tier === 'full' ? [0.38, 0.32] : [0.28]
    propRimLights.forEach((light, index) => {
      const base = rimIntensities[index] ?? 0.28
      light.intensity = base * propRimFade * liteScale
    })

    if (propFill) {
      propFill.intensity = 0.18 * propRimFade * liteScale
    }

    const revealBand =
      scroll.manualCharge >= 0.5
        ? Math.min(1, (scroll.manualCharge - 0.5) / 0.25)
        : 0
    platformSpill.intensity = scroll.signal * 0.85 + revealBand * 1.2
  }

  const dispose = () => {
    platformSpill.dispose()
    for (const light of lights) {
      light.dispose()
    }
    for (const light of pointLights) {
      light.dispose()
    }
    for (const light of propRimLights) {
      light.dispose()
    }
    propFill?.dispose()
  }

  return { group, tick, dispose }
}
