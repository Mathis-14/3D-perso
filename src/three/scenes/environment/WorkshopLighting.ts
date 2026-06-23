import { Color, DirectionalLight, Group, PointLight } from 'three'
import { ACCENT_ARC, PRACTICAL_WARM, WINDOW_LIGHT } from '../../palette'
import type { ScrollState } from '../../core/Loop'
import type { SceneTier } from './detectSceneTier'
import {
  getBuildAspect,
  PLATFORM_FLOOR_ACCENT_L,
  PLATFORM_LEFT_BOUNCE,
  resolveFullHeroProxies,
  resolveFullLightingAnchors,
  resolveLiteHeroProxies
} from './crateFraming'
import { BACK_WALL_Z, BACK_WINDOW_X, SIDE_WALL_X, SIDE_WINDOW_Z, VISIBLE_SIDE_BAY_X, VISIBLE_SIDE_BAY_Y, VISIBLE_SIDE_BAY_Z, WINDOW_Y } from './stageConstants'
import { effectiveWindowBoost } from './workshopMaterials'

export interface WorkshopLighting {
  group: Group
  tick: (time: number, scroll: ScrollState, reducedMotion: boolean) => void
  dispose: () => void
}

const spillTint = new Color()

export function createWorkshopLighting(tier: SceneTier): WorkshopLighting {
  const group = new Group()
  const lights: DirectionalLight[] = []
  const pointLights: PointLight[] = []
  const propRimLights: PointLight[] = []
  let propFill: DirectionalLight | null = null
  let platformBounce: DirectionalLight | null = null

  const windowXs = tier === 'full' ? [-VISIBLE_SIDE_BAY_X, VISIBLE_SIDE_BAY_X] : [0]
  const windowZs = tier === 'full' ? [VISIBLE_SIDE_BAY_Z, VISIBLE_SIDE_BAY_Z] : [BACK_WALL_Z + 0.8]
  const windowYs = tier === 'full' ? [VISIBLE_SIDE_BAY_Y + 0.55, VISIBLE_SIDE_BAY_Y + 0.55] : [WINDOW_Y]
  const liteScale = tier === 'lite' ? 0.65 : 1

  const platformSpill = new PointLight(ACCENT_ARC, 0.15, 11, 1.35)
  platformSpill.position.set(0, 0.45, 0.6)
  group.add(platformSpill)

  if (tier === 'full') {
    const fullHeroes = resolveFullHeroProxies(getBuildAspect())
    const anchors = resolveFullLightingAnchors(fullHeroes)

    const leftWindow = new DirectionalLight(WINDOW_LIGHT, 1.05)
    leftWindow.position.set(-VISIBLE_SIDE_BAY_X - 1.2, VISIBLE_SIDE_BAY_Y + 1.5, VISIBLE_SIDE_BAY_Z + 0.5)
    group.add(leftWindow)
    lights.push(leftWindow)

    const rightWindow = new DirectionalLight(WINDOW_LIGHT, 1.05)
    rightWindow.position.set(VISIBLE_SIDE_BAY_X + 1.2, VISIBLE_SIDE_BAY_Y + 1.5, VISIBLE_SIDE_BAY_Z + 0.5)
    group.add(rightWindow)
    lights.push(rightWindow)

    const backLeftWindow = new DirectionalLight(WINDOW_LIGHT, 0.62)
    backLeftWindow.position.set(-BACK_WINDOW_X, WINDOW_Y, BACK_WALL_Z - 1.2)
    group.add(backLeftWindow)
    lights.push(backLeftWindow)

    const backRightWindow = new DirectionalLight(WINDOW_LIGHT, 0.62)
    backRightWindow.position.set(BACK_WINDOW_X, WINDOW_Y, BACK_WALL_Z - 1.2)
    group.add(backRightWindow)
    lights.push(backRightWindow)

    const leftRim = new PointLight(PRACTICAL_WARM, 0.38, 6.5, 1.5)
    leftRim.position.set(anchors.leftRim.x, anchors.leftRim.y, anchors.leftRim.z)
    group.add(leftRim)
    propRimLights.push(leftRim)

    const rightRim = new PointLight(PRACTICAL_WARM, 0.34, 6.5, 1.5)
    rightRim.position.set(anchors.rightRim.x, anchors.rightRim.y, anchors.rightRim.z)
    group.add(rightRim)
    propRimLights.push(rightRim)

    propFill = new DirectionalLight(PRACTICAL_WARM, 0.18)
    propFill.position.set(-2.0, 2.4, 5.5)
    group.add(propFill)

    const floorAccentL = new PointLight(PRACTICAL_WARM, 0.3, 7, 1.6)
    floorAccentL.position.set(
      PLATFORM_FLOOR_ACCENT_L.x,
      PLATFORM_FLOOR_ACCENT_L.y,
      PLATFORM_FLOOR_ACCENT_L.z
    )
    group.add(floorAccentL)
    propRimLights.push(floorAccentL)

    const floorAccentR = new PointLight(PRACTICAL_WARM, 0.28, 7, 1.6)
    floorAccentR.position.set(anchors.floorAccentR.x, anchors.floorAccentR.y, anchors.floorAccentR.z)
    group.add(floorAccentR)
    propRimLights.push(floorAccentR)

    const leftBounce = new PointLight(PRACTICAL_WARM, 0.32, 6.5, 1.45)
    leftBounce.position.set(
      PLATFORM_LEFT_BOUNCE.x,
      PLATFORM_LEFT_BOUNCE.y,
      PLATFORM_LEFT_BOUNCE.z
    )
    group.add(leftBounce)
    propRimLights.push(leftBounce)

    const rightBounce = new PointLight(PRACTICAL_WARM, 0.34, 6.5, 1.45)
    rightBounce.position.set(anchors.rightBounce.x, anchors.rightBounce.y, anchors.rightBounce.z)
    group.add(rightBounce)
    propRimLights.push(rightBounce)

    platformBounce = new DirectionalLight(PRACTICAL_WARM, 0.14)
    platformBounce.position.set(0, 0.9, -0.4)
    group.add(platformBounce)
  } else {
    const liteHeroes = resolveLiteHeroProxies()
    const leftHero = liteHeroes[0]!
    const rightHero = liteHeroes[1]!

    const centerWindow = new DirectionalLight(WINDOW_LIGHT, 0.32)
    centerWindow.position.set(0, WINDOW_Y, BACK_WALL_Z - 1.5)
    group.add(centerWindow)
    lights.push(centerWindow)

    const leftRim = new PointLight(PRACTICAL_WARM, 0.28 * liteScale, 4.2)
    leftRim.position.set(leftHero.x, 1.35, leftHero.z + 0.07)
    group.add(leftRim)
    propRimLights.push(leftRim)

    const rightRim = new PointLight(PRACTICAL_WARM, 0.24 * liteScale, 4.0)
    rightRim.position.set(rightHero.x, 1.32, rightHero.z)
    group.add(rightRim)
    propRimLights.push(rightRim)
  }

  for (let i = 0; i < windowXs.length; i += 1) {
    const x = windowXs[i]!
    const z = windowZs[i]!
    const y = windowYs[i] ?? WINDOW_Y
    const windowPoint = new PointLight(WINDOW_LIGHT, 0.68, 18)
    windowPoint.position.set(x, y, z)
    group.add(windowPoint)
    pointLights.push(windowPoint)
  }

  const baseIntensity = tier === 'full' ? 1.05 : 0.52

  const tick: WorkshopLighting['tick'] = (time, scroll, reducedMotion) => {
    const windowBoost = effectiveWindowBoost(scroll)
    const flicker = reducedMotion ? 1 : 0.92 + 0.08 * Math.sin(time * 1.7)
    const intensity = (baseIntensity + windowBoost * 0.22) * flicker * liteScale

    for (const light of lights) {
      light.intensity = intensity
    }
    const pointIntensity = (0.62 + windowBoost * 0.14) * flicker * liteScale
    for (const light of pointLights) {
      light.intensity = pointIntensity
    }

    const propRimFade = 0.48 + 0.52 * Math.max(0, 1 - scroll.signal / 0.5)
    const rimIntensities =
      tier === 'full' ? [0.42, 0.38, 0.34, 0.32, 0.36, 0.38] : [0.28, 0.24]
    propRimLights.forEach((light, index) => {
      const base = rimIntensities[index] ?? 0.28
      light.intensity = base * propRimFade * liteScale
    })

    if (propFill) {
      propFill.intensity = (0.16 + scroll.signal * 0.12) * propRimFade * liteScale
    }

    const revealBand =
      scroll.manualCharge >= 0.5
        ? Math.min(1, (scroll.manualCharge - 0.5) / 0.25)
        : 0
    const signal = scroll.signal
    platformSpill.color.copy(
      spillTint.copy(ACCENT_ARC).lerp(PRACTICAL_WARM, Math.min(1, signal * 0.55 + 0.22))
    )
    platformSpill.intensity = 0.15 + signal * 0.85 + revealBand * 1.0

    if (platformBounce) {
      platformBounce.intensity = (0.14 + signal * 0.38 + revealBand * 0.2) * liteScale
    }
  }

  const dispose = () => {
    platformSpill.dispose()
    platformBounce?.dispose()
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
