import { Color, Group, MeshBasicMaterial, MeshPhysicalMaterial, Vector3 } from 'three'
import type { PointerState } from '../../interactions'
import type { ScrollState } from '../../core/Loop'
import { WHITE_SCREEN_FLASH_AT } from '../../core/detonationTiming'
import type { LightningPool } from '../lightning/LightningPool'
import {
  buildChargeBoltProfile,
  type PickContext
} from '../lightning/boltTargeting'
import type { ScreenFlash } from './ScreenFlash'
import type { OverloadLightning } from './OverloadLightning'
import type { StrikeEventBuffer } from './StrikeEventBuffer'
import type { ExplosionVfx } from './ExplosionVfx'
import type { ElectrostaticPapers } from './ElectrostaticPapers'
import type { OverloadSmoke } from './OverloadSmoke'
import type { CoilPedestal } from './createCoilPedestal'
import type { CoilVisualController } from './teslaCoilVisualState'
import {
  COIL_DESTRUCTION_END,
  COIL_DISSOLVE_AFTER_FLASH,
  COIL_RUPTURE_START,
  COPPER_HEAT_CHARGE_WEIGHT,
  COPPER_HEAT_INTENSITY_WEIGHT
} from './teslaCoilConstants'
import { applyCopperHeat } from './teslaCoilMaterials'
import { clamp01, smoothstep01 } from './teslaCoilMath'
import { ACCENT_ARC, ACCENT_SURGE, BOLT_CORE, BOLT_EDGE, heatColor } from '../../palette'

const ZERO_JITTER = new Vector3(0, 0, 0)

export interface TeslaCoilTickDeps {
  group: Group
  state: () => 'intact' | 'detonating'
  setState: (s: 'intact' | 'detonating') => void
  visual: CoilVisualController
  torusAssembly: Group
  railingGroup: Group
  coreGroup: Group
  bandStackGroup: Group
  platformMat: MeshPhysicalMaterial
  torusMat: MeshPhysicalMaterial
  railingMat: MeshPhysicalMaterial
  finialMat: MeshPhysicalMaterial
  copperMat: MeshPhysicalMaterial
  pedestal: CoilPedestal
  hotRimMat: MeshBasicMaterial
  lightning: LightningPool
  overloadLightning: OverloadLightning
  strikeEventBuffer: StrikeEventBuffer
  explosionVfx: ExplosionVfx
  electrostaticPapers: ElectrostaticPapers | null
  overloadSmoke: OverloadSmoke
  screenFlash: ScreenFlash
  boltAnchors: Parameters<LightningPool['tick']>[2]['anchors']
  poolSlotCount: number
  flashEnabled: boolean
  currentAccent: Color
  detonationTime: () => number
  setDetonationTime: (t: number) => void
  prevTime: () => number
  setPrevTime: (t: number) => void
  resetLo: number
  preDetonationShake: () => number
  setPreDetonationShake: (v: number) => void
  screenFlashFired: () => boolean
  setScreenFlashFired: (v: boolean) => void
  setCoilDepthWrite: (enabled: boolean) => void
  setCoilVisualIntensity: (value: number, detonationAge?: number) => void
  destroyCoilNow: () => void
  setPhysicalMaterialEmissive: (
    material: MeshPhysicalMaterial,
    color: Color,
    scalar: number,
    intensity: number
  ) => void
  detonate: (time: number) => void
  resetCoil: () => void
  tmpBoltColor: Color
  tmpHeat: Color
  tmpCopperHeat: Color
}

export function createTeslaCoilTick(deps: TeslaCoilTickDeps) {
  return (time: number, scroll: ScrollState, pointer: PointerState, reducedMotion: boolean) => {
    const {
      group,
      state,
      visual,
      torusAssembly,
      railingGroup,
      coreGroup,
      bandStackGroup,
      platformMat,
      torusMat,
      railingMat,
      finialMat,
      copperMat,
      pedestal,
      hotRimMat,
      lightning,
      overloadLightning,
      strikeEventBuffer,
      explosionVfx,
      electrostaticPapers,
      overloadSmoke,
      screenFlash,
      boltAnchors,
      poolSlotCount,
      flashEnabled,
      currentAccent,
      detonationTime,
      prevTime,
      setPrevTime,
      resetLo,
      preDetonationShake,
      setPreDetonationShake,
      screenFlashFired,
      setScreenFlashFired,
      setCoilDepthWrite,
      setCoilVisualIntensity,
      destroyCoilNow,
      setPhysicalMaterialEmissive,
      detonate,
      resetCoil,
      tmpBoltColor,
      tmpHeat,
      tmpCopperHeat
    } = deps

    const dt = prevTime() < 0 ? 0 : Math.min(time - prevTime(), 0.05)
    setPrevTime(time)

    const ramp = smoothstep01(scroll.progress, 0.04, 0.42)
    const intensity = clamp01(ramp)
    const intro = 1 - scroll.bright

    const mCharge = clamp01(scroll.manualCharge)

    if (state() === 'intact' && scroll.detonateNow) {
      detonate(time)
    } else if (state() === 'detonating' && scroll.manualCharge < resetLo && scroll.bright <= 0) {
      resetCoil()
    }
    const exploded = state() === 'detonating'
    const detonationAge = exploded ? time - detonationTime() : -1

    setCoilDepthWrite(!(exploded && detonationAge >= COIL_RUPTURE_START))

    const postFlash = exploded && detonationAge >= WHITE_SCREEN_FLASH_AT
    const sceneDissolved =
      exploded && detonationAge >= WHITE_SCREEN_FLASH_AT + COIL_DISSOLVE_AFTER_FLASH
    const destructionProgress =
      exploded ? smoothstep01(detonationAge, COIL_RUPTURE_START, COIL_DESTRUCTION_END) : 0
    const destructionComplete = exploded && (destructionProgress >= 1 || sceneDissolved)

    if (postFlash && !screenFlashFired()) {
      if (flashEnabled) screenFlash.fire(time)
      overloadLightning.reset()
      strikeEventBuffer.reset()
      setScreenFlashFired(true)
    }

    currentAccent.copy(scroll.bright > 0.1 ? ACCENT_SURGE : ACCENT_ARC)
    const scrollExplosionEase = smoothstep01(scroll.explosion, 0.06, 0.92)
    const preBurstTension =
      state() === 'intact'
        ? clamp01(Math.max(scrollExplosionEase * 0.2 + mCharge * mCharge * 0.8, mCharge * 0.9))
        : 0
    const preBurstShake = reducedMotion ? 0 : preBurstTension * preBurstTension
    setPreDetonationShake(preBurstShake * (1 - scroll.bright) * 0.85)

    if (state() === 'intact') {
      const wobble = intensity * 0.008 + preBurstShake * 0.075 + mCharge * 0.014
      const jitterX =
        Math.sin(time * 52) * preBurstShake * 0.028 +
        Math.sin(time * 91 + 1.7) * preBurstShake * 0.014
      const jitterZ =
        Math.cos(time * 47) * preBurstShake * 0.022 +
        Math.sin(time * 83 + 0.9) * preBurstShake * 0.012
      if (!reducedMotion) {
        torusAssembly.position.x = Math.sin(time * 22) * wobble + pointer.current.x * 0.04
        torusAssembly.position.z = Math.cos(time * 19) * wobble * 0.6
        railingGroup.position.set(-jitterX * 0.7, 0, -jitterZ * 0.7)
        coreGroup.position.set(jitterX, 0, jitterZ)
        bandStackGroup.position.set(jitterX * 1.2, 0, jitterZ * 1.2)
      } else {
        torusAssembly.position.x = 0
        torusAssembly.position.z = 0
        railingGroup.position.set(0, 0, 0)
        coreGroup.position.set(0, 0, 0)
        bandStackGroup.position.set(0, 0, 0)
      }
      torusAssembly.position.y = 0
      torusAssembly.rotation.set(0, 0, 0)
      torusAssembly.visible = intro > 0.02
    } else {
      railingGroup.position.set(0, 0, 0)
      coreGroup.position.set(0, 0, 0)
      bandStackGroup.position.set(0, 0, 0)
      torusAssembly.position.set(0, 0, 0)
      torusAssembly.rotation.set(0, 0, 0)
      torusAssembly.visible = intro > 0.02 && !visual.coilDestroyed && !destructionComplete
    }

    const idlePulse = 0.5 + 0.5 * Math.sin(time * 1.4)
    const rimAlive = (1 - smoothstep01(scroll.explosion, 0.3, 0.85)) * intro
    const speckSuppress =
      exploded && !reducedMotion ? 1 - smoothstep01(scroll.overload, 0.06, 0.42) : 1
    hotRimMat.opacity =
      (0.1 + idlePulse * 0.06 + intensity * 0.35 + mCharge * 0.28) * rimAlive * speckSuppress

    const detonationFlash =
      exploded ? Math.max(0, 1 - (time - detonationTime()) * 1.2) : 0
    if (!visual.coilDestroyed) {
      const copperT = clamp01(
        intensity * COPPER_HEAT_INTENSITY_WEIGHT +
          mCharge * COPPER_HEAT_CHARGE_WEIGHT +
          detonationFlash +
          scroll.overload * 0.8
      )
      applyCopperHeat(copperMat, copperT, scroll.overload, detonationFlash, tmpCopperHeat)

      // Cinematic metal: scene lights + IBL carry the read; emissive only on flash spikes.
      const flashOnly = Math.max(detonationFlash, scroll.overload * 0.12 * (1 - scroll.bright))
      const clearMetalEmissive = () => {
        platformMat.emissive.setRGB(0, 0, 0)
        platformMat.emissiveIntensity = 0
        torusMat.emissive.setRGB(0, 0, 0)
        torusMat.emissiveIntensity = 0
        railingMat.emissive.setRGB(0, 0, 0)
        railingMat.emissiveIntensity = 0
        finialMat.emissive.setRGB(0, 0, 0)
        finialMat.emissiveIntensity = 0
      }

      if (flashOnly > 0.025) {
        heatColor(flashOnly * 0.75, tmpHeat)
        const flashScalar = flashOnly * 0.26
        setPhysicalMaterialEmissive(platformMat, currentAccent, flashScalar * 0.55, 0.75)
        platformMat.emissive.lerp(tmpHeat, flashOnly * 0.35)
        setPhysicalMaterialEmissive(torusMat, currentAccent, flashScalar * 0.42, 0.65)
        torusMat.emissive.lerp(tmpHeat, flashOnly * 0.28)
        setPhysicalMaterialEmissive(railingMat, currentAccent, flashScalar * 0.32, 0.55)
        setPhysicalMaterialEmissive(finialMat, currentAccent, flashScalar * 0.22, 0.45)
      } else {
        clearMetalEmissive()
      }

      const baseDrive = clamp01(intensity * 0.35 + mCharge * 0.45)
      pedestal.platformMat.emissive.setRGB(baseDrive * 0.015, baseDrive * 0.03, baseDrive * 0.05)
      pedestal.platformMat.emissiveIntensity = baseDrive * 0.18 + detonationFlash * 0.45
      pedestal.barrelWoodMat.emissive.setRGB(0, 0, 0)
      pedestal.barrelWoodMat.emissiveIntensity = 0
    }

    if (destructionComplete) {
      destroyCoilNow()
    } else if (exploded) {
      setCoilVisualIntensity(intro, detonationAge)
    } else {
      setCoilVisualIntensity(intro)
    }

    const boltDrive = clamp01(0.12 + mCharge * 0.88 + scroll.explosion * 0.1)
    const chargePhaseIntensity = clamp01(
      mCharge * 0.8 + scroll.signal * 0.35 + scroll.explosion * 0.12
    )
    const boltIntensity =
      intro > 0.05 && !visual.coilDestroyed && !sceneDissolved
        ? exploded
          ? clamp01(intensity * boltDrive * 0.42 + scroll.overload * 0.82 + mCharge * 0.12)
          : Math.max(intensity * boltDrive, chargePhaseIntensity * 0.95)
        : 0

    const profile = buildChargeBoltProfile(
      { manualCharge: mCharge, signal: scroll.signal, explosion: scroll.explosion },
      preBurstShake,
      poolSlotCount
    )
    profile.intensity = boltIntensity > 0 ? Math.max(profile.intensity, boltIntensity) : 0

    const endpointJitter = reducedMotion ? ZERO_JITTER : railingGroup.position
    const pickCtx: PickContext = {
      anchors: boltAnchors,
      reach: profile.reach,
      reachScale: 1,
      endpointJitter: preBurstShake > 0 ? endpointJitter : undefined
    }

    const cageAlive =
      exploded && detonationAge >= 0
        ? (1 - smoothstep01(detonationAge, 0.95, 2.25)) *
          (1 - smoothstep01(detonationAge, COIL_DESTRUCTION_END - 0.3, COIL_DESTRUCTION_END))
        : 1
    const overloadPickCtx: PickContext = {
      anchors: boltAnchors,
      reach: { min: 1.8, max: 3.2 },
      reachScale: 1,
      endpointJitter: reducedMotion ? undefined : railingGroup.position,
      cageAlive,
      reducedMotion
    }

    overloadLightning.tick(
      time,
      dt,
      visual.coilDestroyed || sceneDissolved ? 0 : scroll.overload,
      reducedMotion,
      overloadPickCtx
    )

    const strikeVisibility =
      exploded && detonationAge >= 0 && !sceneDissolved
        ? (1 - smoothstep01(detonationAge, 3.9, 4.05)) *
          (1 - clamp01(scroll.bright * 1.28)) *
          clamp01(scroll.overload)
        : 0
    strikeEventBuffer.tick(time, strikeVisibility, reducedMotion)

    explosionVfx.tick(
      time,
      dt,
      detonationAge,
      scroll.overload,
      scroll.bright,
      sceneDissolved,
      reducedMotion
    )
    electrostaticPapers?.tick(
      time,
      dt,
      detonationAge,
      scroll.overload,
      scroll.bright,
      sceneDissolved,
      reducedMotion
    )
    overloadSmoke.tick(detonationAge, scroll.bright, sceneDissolved)
    screenFlash.tick(time, dt)

    group.position.set(0, 0, 0)

    tmpBoltColor.copy(BOLT_EDGE)
    tmpBoltColor.lerp(BOLT_CORE, clamp01(profile.colorT * 0.35 + scroll.overload * 0.72))
    lightning.setColor(tmpBoltColor)
    tmpHeat.copy(BOLT_EDGE)
    tmpHeat.lerp(BOLT_CORE, profile.colorT)
    lightning.setCoreColor(tmpHeat)
    lightning.tick(time, profile, pickCtx)
  }
}
