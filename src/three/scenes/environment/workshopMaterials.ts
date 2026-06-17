import { MeshPhysicalMaterial, MeshStandardMaterial } from 'three'
import { WINDOW_LIGHT, WORKSHOP_STONE, WORKSHOP_WOOD } from '../../palette'

export function createWoodWallMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: WORKSHOP_WOOD,
    roughness: 0.92,
    metalness: 0.02
  })
}

export function createMullionMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: WORKSHOP_STONE,
    roughness: 0.55,
    metalness: 0.65
  })
}

export function createWindowEmissiveMaterial(): MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({
    color: WINDOW_LIGHT,
    emissive: WINDOW_LIGHT,
    emissiveIntensity: 0.85,
    roughness: 0.35,
    metalness: 0,
    transparent: true,
    opacity: 0.95
  })
}
