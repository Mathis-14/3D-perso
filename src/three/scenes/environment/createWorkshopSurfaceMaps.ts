import {
  LinearFilter,
  LinearMipMapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  type MeshStandardMaterial,
  type ShaderMaterial,
  type WebGLRenderer
} from 'three'
import type { SceneTier } from './detectSceneTier'

const TEXTURE_BASE = '/textures/workshop'
const ANISOTROPY_CAP = 4

export interface WorkshopSurfaceMapSet {
  woodNormal: Texture
  woodAo: Texture
  woodAlbedo: Texture
  stoneNormal: Texture
  stoneAo: Texture
  stoneAlbedo: Texture
  dispose: () => void
}

export interface WorkshopMapTargets {
  brickMaterials: MeshStandardMaterial[]
  beamMaterials: MeshStandardMaterial[]
  crateMaterials: MeshStandardMaterial[]
  depthCrateMaterials?: MeshStandardMaterial[]
  floorMaterial?: ShaderMaterial
}

function configureMap(
  texture: Texture,
  renderer: WebGLRenderer,
  colorSpace: typeof NoColorSpace | typeof SRGBColorSpace,
  repeat = new Vector2(2, 2)
) {
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.repeat.copy(repeat)
  texture.colorSpace = colorSpace
  texture.minFilter = LinearMipMapLinearFilter
  texture.magFilter = LinearFilter
  texture.anisotropy = Math.min(ANISOTROPY_CAP, renderer.capabilities.getMaxAnisotropy())
  texture.needsUpdate = true
}

function bindWoodMaps(
  mat: MeshStandardMaterial,
  albedo: Texture,
  normal: Texture,
  ao: Texture,
  repeat: Vector2,
  opts: { warmTint?: boolean; normalScale?: number } = {}
) {
  mat.map = albedo
  mat.normalMap = normal
  mat.aoMap = ao
  mat.color.set(opts.warmTint ? '#e8d4c0' : '#ffffff')
  const ns = opts.normalScale ?? 0.85
  mat.normalScale.set(ns, ns)
  mat.aoMapIntensity = opts.warmTint ? 0.92 : 0.72
  albedo.repeat.copy(repeat)
  normal.repeat.copy(repeat)
  ao.repeat.copy(repeat)
}

function bindStoneMaps(
  mat: MeshStandardMaterial,
  albedo: Texture,
  normal: Texture,
  ao: Texture,
  repeat: Vector2
) {
  mat.map = albedo
  mat.normalMap = normal
  mat.aoMap = ao
  mat.color.set('#ffffff')
  mat.normalScale.set(0.45, 0.45)
  mat.aoMapIntensity = 0.68
  albedo.repeat.copy(repeat)
  normal.repeat.copy(repeat)
  ao.repeat.copy(repeat)
}

function bindFloorMaps(
  mat: ShaderMaterial,
  woodAlbedo: Texture,
  woodNormal: Texture,
  woodAo: Texture,
  stoneAlbedo: Texture,
  stoneNormal: Texture,
  stoneAo: Texture
): void {
  const woodRepeat = new Vector2(2.2, 2.2)
  const stoneRepeat = new Vector2(1.6, 1.6)
  for (const [tex, repeat] of [
    [woodAlbedo, woodRepeat],
    [woodNormal, woodRepeat],
    [woodAo, woodRepeat],
    [stoneAlbedo, stoneRepeat],
    [stoneNormal, stoneRepeat],
    [stoneAo, stoneRepeat]
  ] as const) {
    tex.repeat.copy(repeat)
    tex.needsUpdate = true
  }
  mat.uniforms.uHasMaps!.value = 1
  mat.uniforms.uWoodAlbedo!.value = woodAlbedo
  mat.uniforms.uWoodNormal!.value = woodNormal
  mat.uniforms.uWoodAo!.value = woodAo
  mat.uniforms.uStoneAlbedo!.value = stoneAlbedo
  mat.uniforms.uStoneNormal!.value = stoneNormal
  mat.uniforms.uStoneAo!.value = stoneAo
}

export function applyWorkshopSurfaceMaps(
  maps: WorkshopSurfaceMapSet,
  targets: WorkshopMapTargets
): void {
  const woodRepeat = new Vector2(2.5, 2.5)
  const crateRepeat = new Vector2(1.8, 1.8)
  const brickRepeat = new Vector2(4, 4)
  for (const mat of targets.beamMaterials) {
    bindWoodMaps(mat, maps.woodAlbedo, maps.woodNormal, maps.woodAo, woodRepeat)
  }
  for (const mat of targets.brickMaterials) {
    bindStoneMaps(mat, maps.stoneAlbedo, maps.stoneNormal, maps.stoneAo, brickRepeat)
  }
  for (const mat of targets.crateMaterials) {
    bindWoodMaps(mat, maps.woodAlbedo, maps.woodNormal, maps.woodAo, crateRepeat, {
      warmTint: true,
      normalScale: 1.1
    })
  }
  if (targets.depthCrateMaterials) {
    for (const mat of targets.depthCrateMaterials) {
      bindWoodMaps(mat, maps.woodAlbedo, maps.woodNormal, maps.woodAo, crateRepeat, {
        normalScale: 0.72
      })
    }
  }
  if (targets.floorMaterial) {
    bindFloorMaps(
      targets.floorMaterial,
      maps.woodAlbedo,
      maps.woodNormal,
      maps.woodAo,
      maps.stoneAlbedo,
      maps.stoneNormal,
      maps.stoneAo
    )
  }
}

export function loadWorkshopSurfaceMaps(
  renderer: WebGLRenderer,
  tier: SceneTier
): Promise<WorkshopSurfaceMapSet | null> {
  if (tier === 'lite') return Promise.resolve(null)

  const startedAt = performance.now()
  console.info('[hero] workshop_maps_build_start', { tier: 'full' })

  const loader = new TextureLoader()
  const load = (url: string) =>
    new Promise<Texture>((resolve, reject) => {
      loader.load(url, resolve, undefined, reject)
    })

  return Promise.all([
    load(`${TEXTURE_BASE}/wood-grain-normal.png`),
    load(`${TEXTURE_BASE}/wood-grain-ao.png`),
    load(`${TEXTURE_BASE}/wood-grain-albedo.png`),
    load(`${TEXTURE_BASE}/stone-slab-normal.png`),
    load(`${TEXTURE_BASE}/stone-slab-ao.png`),
    load(`${TEXTURE_BASE}/stone-slab-albedo.png`)
  ])
    .then(([woodNormal, woodAo, woodAlbedo, stoneNormal, stoneAo, stoneAlbedo]) => {
      configureMap(woodNormal, renderer, NoColorSpace)
      configureMap(woodAo, renderer, NoColorSpace)
      configureMap(woodAlbedo, renderer, SRGBColorSpace)
      configureMap(stoneNormal, renderer, NoColorSpace, new Vector2(8, 8))
      configureMap(stoneAo, renderer, NoColorSpace, new Vector2(8, 8))
      configureMap(stoneAlbedo, renderer, SRGBColorSpace, new Vector2(8, 8))

      console.info('[hero] workshop_maps_build_complete', {
        duration_ms: Math.round(performance.now() - startedAt)
      })

      return {
        woodNormal,
        woodAo,
        woodAlbedo,
        stoneNormal,
        stoneAo,
        stoneAlbedo,
        dispose: () => {
          woodNormal.dispose()
          woodAo.dispose()
          woodAlbedo.dispose()
          stoneNormal.dispose()
          stoneAo.dispose()
          stoneAlbedo.dispose()
        }
      }
    })
    .catch((error) => {
      console.warn('[hero] workshop_maps_build_failed', { error: String(error) })
      return null
    })
}
