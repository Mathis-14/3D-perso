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
    color: new Color('#484038'),
    metalness: 1.0,
    roughness: 0.48,
    clearcoat: 0.08,
    transparent: true,
    opacity: 1,
    emissive: new Color('#000000'),
    emissiveIntensity: 0
  })

  const finial = new MeshPhysicalMaterial({
    color: new Color('#9ca4b0'),
    metalness: 1.0,
    roughness: 0.28,
    clearcoat: 0.12,
    transparent: true,
    opacity: 1,
    emissive: new Color('#000000'),
    emissiveIntensity: 0
  })

  const core = new MeshPhysicalMaterial({
    color: new Color('#2a1e16'),
    metalness: 0.0,
    roughness: 0.68,
    clearcoat: 0.3,
    clearcoatRoughness: 0.4,
    transparent: true,
    opacity: 1
  })

  const copper = new MeshPhysicalMaterial({
    color: new Color('#c88848'),
    metalness: 1.0,
    roughness: 0.20,
    clearcoat: 0.08,
    transparent: true,
    opacity: 1,
    emissive: new Color('#000000'),
    emissiveIntensity: 0,
    envMapIntensity: 1.12,
    anisotropy: 0.32,
    anisotropyRotation: Math.PI / 2
  })

  const base = new MeshPhysicalMaterial({
    color: new Color('#3a281c'),
    metalness: 0.0,
    roughness: 0.88,
    clearcoat: 0,
    transparent: true,
    opacity: 1,
    emissive: new Color('#000000'),
    emissiveIntensity: 0
  })

  const platform = steel.clone()

  const torus = new MeshPhysicalMaterial({
    color: new Color('#917a58'),
    metalness: 1.0,
    roughness: 0.38,
    clearcoat: 0.12,
    clearcoatRoughness: 0.18,
    anisotropy: 0.15,
    transparent: true,
    opacity: 1,
    emissive: new Color('#000000'),
    emissiveIntensity: 0,
    envMapIntensity: 1.12
  })

  steel.envMapIntensity = 0.9
  finial.envMapIntensity = 0.8

  const cageSteel = new MeshPhysicalMaterial({
    color: new Color('#363430'),
    metalness: 1.0,
    roughness: 0.58,
    clearcoat: 0.06,
    transparent: true,
    opacity: 1,
    emissive: new Color('#000000'),
    emissiveIntensity: 0,
    envMapIntensity: 0.85
  })

  const ringSteel = cageSteel.clone()
  const legSteel = cageSteel.clone()

  const hotRim = new MeshBasicMaterial({
    color: HOT_RIM.clone(),
    transparent: true,
    opacity: 0.22,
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
    .multiplyScalar(t * (0.22 + overload * 0.65 + detonationFlash * 0.45))
  material.emissiveIntensity = 0.85 + t * 0.35
}
