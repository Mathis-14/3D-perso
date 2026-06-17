import { Color, MeshBasicMaterial, MeshPhysicalMaterial } from 'three'
import { heatColor, HOT_RIM } from '../../palette'

export interface TeslaCoilMaterials {
  platform: MeshPhysicalMaterial
  torus: MeshPhysicalMaterial
  copper: MeshPhysicalMaterial
  base: MeshPhysicalMaterial
  core: MeshPhysicalMaterial
  finial: MeshPhysicalMaterial
  steel: MeshPhysicalMaterial
  cageSteel: MeshPhysicalMaterial
  ringSteel: MeshPhysicalMaterial
  legSteel: MeshPhysicalMaterial
  hotRim: MeshBasicMaterial
}

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v
}

export function createTeslaCoilMaterials(): TeslaCoilMaterials {
  const steel = new MeshPhysicalMaterial({
    color: new Color('#5c5040'),
    metalness: 1.0,
    roughness: 0.42,
    clearcoat: 0,
    transparent: true,
    opacity: 1,
    emissive: new Color('#000000'),
    emissiveIntensity: 0
  })

  const finial = new MeshPhysicalMaterial({
    color: new Color('#aeb4bd'),
    metalness: 1.0,
    roughness: 0.22,
    clearcoat: 0,
    transparent: true,
    opacity: 1
  })

  const core = new MeshPhysicalMaterial({
    color: new Color('#241a12'),
    metalness: 0.0,
    roughness: 0.62,
    clearcoat: 0.35,
    clearcoatRoughness: 0.35,
    transparent: true,
    opacity: 1
  })

  const copper = new MeshPhysicalMaterial({
    color: new Color('#b87333'),
    metalness: 1.0,
    roughness: 0.22,
    clearcoat: 0,
    transparent: true,
    opacity: 1,
    emissive: new Color('#000000'),
    emissiveIntensity: 0
  })

  const base = new MeshPhysicalMaterial({
    color: new Color('#3d2b1f'),
    metalness: 0.0,
    roughness: 0.85,
    clearcoat: 0,
    transparent: true,
    opacity: 1,
    emissive: new Color('#000000'),
    emissiveIntensity: 0
  })

  const platform = steel.clone()

  const torus = new MeshPhysicalMaterial({
    color: new Color('#8a7352'),
    metalness: 1.0,
    roughness: 0.45,
    clearcoat: 0,
    anisotropy: 0.6,
    transparent: true,
    opacity: 1,
    emissive: new Color('#000000'),
    emissiveIntensity: 0
  })

  const cageSteel = new MeshPhysicalMaterial({
    color: new Color('#2a2a2a'),
    metalness: 1.0,
    roughness: 0.65,
    clearcoat: 0,
    transparent: true,
    opacity: 1,
    emissive: new Color('#000000'),
    emissiveIntensity: 0
  })

  const ringSteel = cageSteel.clone()
  const legSteel = cageSteel.clone()

  const hotRim = new MeshBasicMaterial({
    color: HOT_RIM.clone(),
    transparent: true,
    opacity: 0.4,
    depthWrite: false
  })

  return {
    platform,
    torus,
    copper,
    base,
    core,
    finial,
    steel,
    cageSteel,
    ringSteel,
    legSteel,
    hotRim
  }
}

export function applyCopperHeat(
  material: MeshPhysicalMaterial,
  copperT: number,
  overload: number,
  detonationFlash: number,
  out = new Color()
) {
  const t = clamp01(copperT)
  heatColor(t, out)
  material.emissive
    .copy(out)
    .multiplyScalar(t * (0.3 + overload * 0.9 + detonationFlash * 0.6))
  material.emissiveIntensity = 1
}
