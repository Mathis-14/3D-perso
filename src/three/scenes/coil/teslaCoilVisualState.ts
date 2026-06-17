import { Color, Group, MeshBasicMaterial, MeshPhysicalMaterial } from 'three'
import type { LightningPool } from '../lightning/LightningPool'
import type { OverloadLightning } from './OverloadLightning'
import type { StrikeEventBuffer } from './StrikeEventBuffer'
import type { CoilPedestal } from './createCoilPedestal'
import {
  COIL_DESTRUCTION_END,
  COIL_RUPTURE_END,
  COIL_RUPTURE_START
} from './teslaCoilConstants'
import { clamp01, smoothstep01 } from './teslaCoilMath'

export interface CoilVisualDeps {
  railingGroup: Group
  pedestal: CoilPedestal
  coreGroup: Group
  bandStackGroup: Group
  torusAssembly: Group
  platformMat: MeshPhysicalMaterial
  torusMat: MeshPhysicalMaterial
  railingMat: MeshPhysicalMaterial
  finialMat: MeshPhysicalMaterial
  coreMat: MeshPhysicalMaterial
  copperMat: MeshPhysicalMaterial
  hotRimMat: MeshBasicMaterial
  overloadLightning: OverloadLightning
  strikeEventBuffer: StrikeEventBuffer
  lightning: LightningPool
  boltAnchors: Parameters<LightningPool['tick']>[2]['anchors']
}

export interface CoilVisualController {
  coilDestroyed: boolean
  setCoilGeometryVisible: (visible: boolean) => void
  setCoilDepthWrite: (enabled: boolean) => void
  setCoilVisualIntensity: (value: number, detonationAge?: number) => void
  destroyCoilNow: () => void
  restoreCoilNow: () => void
}

export function createCoilVisualController(deps: CoilVisualDeps): CoilVisualController {
  const {
    railingGroup,
    pedestal,
    coreGroup,
    bandStackGroup,
    torusAssembly,
    platformMat,
    torusMat,
    railingMat,
    finialMat,
    coreMat,
    copperMat,
    hotRimMat,
    overloadLightning,
    strikeEventBuffer,
    lightning,
    boltAnchors
  } = deps

  let coilDestroyed = false
  let coilDepthWrite = true

  const setCoilGeometryVisible = (visible: boolean) => {
    railingGroup.visible = visible
    pedestal.platformGroup.visible = visible
    pedestal.barrelGroup.visible = visible
    coreGroup.visible = visible
    bandStackGroup.visible = visible
    torusAssembly.visible = visible
  }

  const setMaterialOpacity = (material: { opacity: number }, opacity: number) => {
    material.opacity = clamp01(opacity)
  }

  const setCoilDepthWrite = (enabled: boolean) => {
    if (coilDepthWrite === enabled) return
    coilDepthWrite = enabled
    platformMat.depthWrite = enabled
    torusMat.depthWrite = enabled
    railingMat.depthWrite = enabled
    pedestal.platformMat.depthWrite = enabled
    pedestal.barrelWoodMat.depthWrite = enabled
    pedestal.ironBandMat.depthWrite = enabled
    finialMat.depthWrite = enabled
    coreMat.depthWrite = enabled
    copperMat.depthWrite = enabled
    pedestal.woodCapMat.depthWrite = enabled
  }

  const destroyCoilNow = () => {
    coilDestroyed = true
    setCoilGeometryVisible(false)
    platformMat.opacity = 0
    torusMat.opacity = 0
    railingMat.opacity = 0
    finialMat.opacity = 0
    coreMat.opacity = 0
    copperMat.opacity = 0
    pedestal.platformMat.opacity = 0
    pedestal.woodCapMat.opacity = 0
    pedestal.barrelWoodMat.opacity = 0
    pedestal.ironBandMat.opacity = 0
    hotRimMat.opacity = 0
    platformMat.emissive.setRGB(0, 0, 0)
    torusMat.emissive.setRGB(0, 0, 0)
    railingMat.emissive.setRGB(0, 0, 0)
    finialMat.emissive.setRGB(0, 0, 0)
    copperMat.emissive.setRGB(0, 0, 0)
    pedestal.platformMat.emissive.setRGB(0, 0, 0)
    pedestal.barrelWoodMat.emissive.setRGB(0, 0, 0)
    pedestal.ironBandMat.emissive.setRGB(0, 0, 0)
    platformMat.emissiveIntensity = 0
    torusMat.emissiveIntensity = 0
    railingMat.emissiveIntensity = 0
    finialMat.emissiveIntensity = 0
    copperMat.emissiveIntensity = 0
    pedestal.platformMat.emissiveIntensity = 0
    pedestal.barrelWoodMat.emissiveIntensity = 0
    pedestal.ironBandMat.emissiveIntensity = 0
    torusAssembly.scale.setScalar(1)
    railingGroup.scale.setScalar(1)
    pedestal.platformGroup.scale.setScalar(1)
    pedestal.barrelGroup.scale.setScalar(1)
    coreGroup.scale.setScalar(1)
    bandStackGroup.scale.setScalar(1)
    torusAssembly.rotation.set(0, 0, 0)
    railingGroup.rotation.set(0, 0, 0)
    coreGroup.rotation.set(0, 0, 0)
    overloadLightning.reset()
    strikeEventBuffer.reset()
    lightning.tick(
      0,
      {
        intensity: 0,
        activeSlots: 0,
        modeWeights: {},
        reach: { min: 1.8, max: 3.2 },
        branchT: 0,
        colorT: 0,
        lifeScale: 1,
        rejitterRate: 0
      },
      {
        anchors: boltAnchors,
        reach: { min: 1.8, max: 3.2 },
        reachScale: 1
      }
    )
  }

  const restoreCoilNow = () => {
    coilDestroyed = false
    setCoilDepthWrite(true)
    platformMat.opacity = 1
    torusMat.opacity = 1
    railingMat.opacity = 1
    finialMat.opacity = 1
    coreMat.opacity = 1
    copperMat.opacity = 1
    pedestal.platformMat.opacity = 1
    pedestal.woodCapMat.opacity = 1
    pedestal.barrelWoodMat.opacity = 1
    pedestal.ironBandMat.opacity = 1
    hotRimMat.opacity = 0.4
    platformMat.emissiveIntensity = 0
    torusMat.emissiveIntensity = 0
    railingMat.emissiveIntensity = 0
    finialMat.emissiveIntensity = 0
    copperMat.emissiveIntensity = 0
    pedestal.platformMat.emissiveIntensity = 0
    pedestal.barrelWoodMat.emissiveIntensity = 0
    pedestal.ironBandMat.emissiveIntensity = 0
    torusAssembly.scale.setScalar(1)
    railingGroup.scale.setScalar(1)
    pedestal.platformGroup.scale.setScalar(1)
    pedestal.barrelGroup.scale.setScalar(1)
    coreGroup.scale.setScalar(1)
    bandStackGroup.scale.setScalar(1)
    torusAssembly.rotation.set(0, 0, 0)
    railingGroup.rotation.set(0, 0, 0)
    coreGroup.rotation.set(0, 0, 0)
    setCoilGeometryVisible(true)
  }

  const setCoilVisualIntensity = (value: number, detonationAge = -1) => {
    const v = clamp01(value)
    if (v <= 0) {
      destroyCoilNow()
      return
    }

    if (detonationAge < 0) {
      setCoilGeometryVisible(true)
      setMaterialOpacity(platformMat, v)
      setMaterialOpacity(torusMat, v)
      setMaterialOpacity(railingMat, v)
      setMaterialOpacity(pedestal.platformMat, v)
      setMaterialOpacity(pedestal.woodCapMat, v)
      setMaterialOpacity(pedestal.barrelWoodMat, v)
      setMaterialOpacity(pedestal.ironBandMat, v)
      setMaterialOpacity(finialMat, v)
      setMaterialOpacity(coreMat, v)
      setMaterialOpacity(copperMat, v)
      hotRimMat.opacity *= v
      torusAssembly.scale.setScalar(1)
      railingGroup.scale.setScalar(1)
      pedestal.platformGroup.scale.setScalar(1)
      pedestal.barrelGroup.scale.setScalar(1)
      coreGroup.scale.setScalar(1)
      bandStackGroup.scale.setScalar(1)
      return
    }

    const rupture = smoothstep01(detonationAge, COIL_RUPTURE_START, COIL_RUPTURE_END)
    const globalAlive = 1 - smoothstep01(detonationAge, COIL_DESTRUCTION_END - 0.3, COIL_DESTRUCTION_END)
    const topAlive = (1 - smoothstep01(detonationAge, 0.78, 1.7)) * globalAlive
    const cageAlive = (1 - smoothstep01(detonationAge, 0.95, 2.25)) * globalAlive
    const coreAlive = (1 - smoothstep01(detonationAge, 1.18, 2.65)) * globalAlive
    const baseAlive = (1 - smoothstep01(detonationAge, 1.55, COIL_DESTRUCTION_END)) * globalAlive
    const bandAlive = (1 - smoothstep01(detonationAge, 1.05, 2.55)) * globalAlive

    torusAssembly.visible = topAlive * v > 0.025
    railingGroup.visible = cageAlive * v > 0.025
    coreGroup.visible = coreAlive * v > 0.025
    bandStackGroup.visible = bandAlive * v > 0.025
    pedestal.platformGroup.visible = baseAlive * v > 0.025
    pedestal.barrelGroup.visible = baseAlive * v > 0.025

    setMaterialOpacity(platformMat, v * topAlive)
    setMaterialOpacity(torusMat, v * topAlive)
    setMaterialOpacity(finialMat, v * topAlive)
    setMaterialOpacity(railingMat, v * cageAlive)
    setMaterialOpacity(coreMat, v * coreAlive)
    setMaterialOpacity(copperMat, v * bandAlive)
    setMaterialOpacity(pedestal.platformMat, v * baseAlive)
    setMaterialOpacity(pedestal.woodCapMat, v * baseAlive)
    setMaterialOpacity(pedestal.barrelWoodMat, v * baseAlive)
    setMaterialOpacity(pedestal.ironBandMat, v * baseAlive)
    hotRimMat.opacity *= v * topAlive

    const topBreak = 1 - topAlive
    const cageBreak = 1 - cageAlive
    const coreBreak = 1 - coreAlive
    const bandBreak = 1 - bandAlive
    torusAssembly.position.y = Math.sin(detonationAge * 18) * rupture * 0.026 - topBreak * 0.07
    torusAssembly.rotation.z = Math.sin(detonationAge * 11) * topBreak * 0.16
    railingGroup.rotation.y = Math.sin(detonationAge * 15) * cageBreak * 0.075
    railingGroup.scale.set(1 + cageBreak * 0.045, 1 - cageBreak * 0.07, 1 + cageBreak * 0.045)
    coreGroup.scale.set(1 - coreBreak * 0.18, 1 + coreBreak * 0.08, 1 - coreBreak * 0.18)
    bandStackGroup.scale.set(1 + bandBreak * 0.055, 1 - bandBreak * 0.09, 1 + bandBreak * 0.055)
  }

  return {
    get coilDestroyed() {
      return coilDestroyed
    },
    setCoilGeometryVisible,
    setCoilDepthWrite,
    setCoilVisualIntensity,
    destroyCoilNow,
    restoreCoilNow
  }
}
