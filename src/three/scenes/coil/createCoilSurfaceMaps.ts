import {
  LinearFilter,
  LinearMipMapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  type MeshPhysicalMaterial,
  type WebGLRenderer
} from 'three'
import type { SceneTier } from '../environment/detectSceneTier'
import type { CoilPedestal } from './createCoilPedestal'
import type { TeslaCoilMaterials } from './teslaCoilMaterials'

const TEXTURE_BASE = '/textures/coil'
const ANISOTROPY_CAP = 4

export interface CoilSurfaceMapSet {
  torusNormal: Texture
  torusAo: Texture
  torusAlbedo: Texture
  torusRoughness: Texture
  copperNormal: Texture
  copperAo: Texture
  copperAlbedo: Texture
  copperRoughness: Texture
  steelNormal: Texture
  steelAo: Texture
  steelAlbedo: Texture
  steelRoughness: Texture
  woodAlbedo: Texture
  woodNormal: Texture
  woodRoughness: Texture
  ironAlbedo: Texture
  ironNormal: Texture
  ironRoughness: Texture
  dispose: () => void
}

function configureMap(texture: Texture, renderer: WebGLRenderer, colorSpace: typeof NoColorSpace | typeof SRGBColorSpace) {
  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.colorSpace = colorSpace
  texture.minFilter = LinearMipMapLinearFilter
  texture.magFilter = LinearFilter
  texture.anisotropy = Math.min(ANISOTROPY_CAP, renderer.capabilities.getMaxAnisotropy())
  texture.needsUpdate = true
}

function bindMetalPbr(
  mat: MeshPhysicalMaterial,
  albedo: Texture,
  roughness: Texture,
  normal: Texture,
  ao: Texture,
  opts: { normalScale: Vector2; aoIntensity: number; repeat: Vector2 }
) {
  mat.map = albedo
  mat.roughnessMap = roughness
  mat.normalMap = normal
  mat.aoMap = ao
  mat.color.set('#ffffff')
  mat.normalScale.copy(opts.normalScale)
  mat.aoMapIntensity = opts.aoIntensity
  albedo.repeat.copy(opts.repeat)
  roughness.repeat.copy(opts.repeat)
  normal.repeat.copy(opts.repeat)
  ao.repeat.copy(opts.repeat)
}

export function loadCoilSurfaceMaps(
  renderer: WebGLRenderer,
  tier: SceneTier
): Promise<CoilSurfaceMapSet | null> {
  if (tier === 'lite') return Promise.resolve(null)

  const startedAt = performance.now()
  console.info('[hero] coil_maps_build_start', { tier: 'full' })

  const loader = new TextureLoader()
  const load = (url: string) =>
    new Promise<Texture>((resolve, reject) => {
      loader.load(url, resolve, undefined, reject)
    })

  const files = [
    'torus-brass-normal.png',
    'torus-brass-ao.png',
    'torus-brass-albedo.png',
    'torus-brass-roughness.png',
    'copper-band-normal.png',
    'copper-band-ao.png',
    'copper-band-albedo.png',
    'copper-band-roughness.png',
    'steel-cage-normal.png',
    'steel-cage-ao.png',
    'steel-cage-albedo.png',
    'steel-cage-roughness.png',
    'pedestal-wood-albedo.png',
    'pedestal-wood-normal.png',
    'pedestal-wood-roughness.png',
    'pedestal-iron-albedo.png',
    'pedestal-iron-normal.png',
    'pedestal-iron-roughness.png'
  ] as const

  return Promise.all(files.map((f) => load(`${TEXTURE_BASE}/${f}`)))
    .then((loaded) => {
      if (loaded.length !== files.length) return null

      const torusNormal = loaded[0]!
      const torusAo = loaded[1]!
      const torusAlbedo = loaded[2]!
      const torusRoughness = loaded[3]!
      const copperNormal = loaded[4]!
      const copperAo = loaded[5]!
      const copperAlbedo = loaded[6]!
      const copperRoughness = loaded[7]!
      const steelNormal = loaded[8]!
      const steelAo = loaded[9]!
      const steelAlbedo = loaded[10]!
      const steelRoughness = loaded[11]!
      const woodAlbedo = loaded[12]!
      const woodNormal = loaded[13]!
      const woodRoughness = loaded[14]!
      const ironAlbedo = loaded[15]!
      const ironNormal = loaded[16]!
      const ironRoughness = loaded[17]!
      const textures = loaded

      for (const t of [
        torusNormal,
        torusAo,
        torusRoughness,
        copperNormal,
        copperAo,
        copperRoughness,
        steelNormal,
        steelAo,
        steelRoughness,
        woodNormal,
        woodRoughness,
        ironNormal,
        ironRoughness
      ]) {
        configureMap(t, renderer, NoColorSpace)
      }
      for (const t of [torusAlbedo, copperAlbedo, steelAlbedo, woodAlbedo, ironAlbedo]) {
        configureMap(t, renderer, SRGBColorSpace)
      }

      console.info('[hero] coil_maps_build_complete', {
        tier: 'full',
        duration_ms: Math.round(performance.now() - startedAt)
      })

      const dispose = () => {
        for (const t of textures) t.dispose()
      }

      return {
        torusNormal,
        torusAo,
        torusAlbedo,
        torusRoughness,
        copperNormal,
        copperAo,
        copperAlbedo,
        copperRoughness,
        steelNormal,
        steelAo,
        steelAlbedo,
        steelRoughness,
        woodAlbedo,
        woodNormal,
        woodRoughness,
        ironAlbedo,
        ironNormal,
        ironRoughness,
        dispose
      }
    })
    .catch((error) => {
      console.error('[hero] coil_maps_build_failed', { error })
      return null
    })
}

export function applyCoilSurfaceMaps(materials: TeslaCoilMaterials, maps: CoilSurfaceMapSet): void {
  bindMetalPbr(materials.torus, maps.torusAlbedo, maps.torusRoughness, maps.torusNormal, maps.torusAo, {
    normalScale: new Vector2(1.2, 0.85),
    aoIntensity: 1.0,
    repeat: new Vector2(12, 6)
  })
  materials.torus.clearcoat = 0.12
  materials.torus.clearcoatRoughness = 0.18
  materials.torus.anisotropy = 0.15
  materials.torus.anisotropyRotation = 0
  materials.torus.color.set('#fff8f0')
  materials.torus.envMapIntensity = 1.16

  bindMetalPbr(materials.copper, maps.copperAlbedo, maps.copperRoughness, maps.copperNormal, maps.copperAo, {
    normalScale: new Vector2(1.0, 1.0),
    aoIntensity: 0.92,
    repeat: new Vector2(6, 1)
  })
  materials.copper.color.set('#ffb868')
  materials.copper.anisotropy = 0.32
  materials.copper.anisotropyRotation = Math.PI / 2
  materials.copper.envMapIntensity = 1.14

  for (const mat of [
    materials.steel,
    materials.platform,
    materials.cageSteel,
    materials.ringSteel,
    materials.legSteel,
    materials.finial
  ]) {
    bindMetalPbr(mat, maps.steelAlbedo, maps.steelRoughness, maps.steelNormal, maps.steelAo, {
      normalScale: new Vector2(0.85, 0.85),
      aoIntensity: 0.8,
      repeat: new Vector2(3, 4)
    })
  }
}

export function applyRailingSurfaceMaps(railingMat: MeshPhysicalMaterial, maps: CoilSurfaceMapSet): void {
  bindMetalPbr(railingMat, maps.steelAlbedo, maps.steelRoughness, maps.steelNormal, maps.steelAo, {
    normalScale: new Vector2(0.85, 0.85),
    aoIntensity: 0.82,
    repeat: new Vector2(3, 4)
  })
  railingMat.color.set('#ffffff')
  railingMat.roughness = 1.0
  railingMat.metalness = 1.0
  railingMat.envMapIntensity = 0.85
}

export function applyPedestalSurfaceMaps(pedestal: CoilPedestal, maps: CoilSurfaceMapSet): void {
  const woodRepeat = new Vector2(4, 1)
  for (const mat of [pedestal.barrelWoodMat, pedestal.woodCapMat]) {
    mat.map = maps.woodAlbedo
    mat.normalMap = maps.woodNormal
    mat.roughnessMap = maps.woodRoughness
    mat.normalScale = new Vector2(0.65, 0.65)
    maps.woodAlbedo.repeat.copy(woodRepeat)
    maps.woodNormal.repeat.copy(woodRepeat)
    maps.woodRoughness.repeat.copy(woodRepeat)
  }

  const ironRepeat = new Vector2(6, 1)
  pedestal.ironBandMat.map = maps.ironAlbedo
  pedestal.ironBandMat.roughnessMap = maps.ironRoughness
  pedestal.ironBandMat.normalMap = maps.ironNormal
  pedestal.ironBandMat.normalScale = new Vector2(0.75, 0.75)
  pedestal.ironBandMat.aoMap = null
  maps.ironAlbedo.repeat.copy(ironRepeat)
  maps.ironRoughness.repeat.copy(ironRepeat)
  maps.ironNormal.repeat.copy(ironRepeat)

  bindMetalPbr(pedestal.platformMat, maps.steelAlbedo, maps.steelRoughness, maps.steelNormal, maps.steelAo, {
    normalScale: new Vector2(0.7, 0.7),
    aoIntensity: 0.75,
    repeat: new Vector2(2, 2)
  })
}

export function applySidePipeMaterials(
  pipeMat: MeshPhysicalMaterial,
  valveMat: MeshPhysicalMaterial,
  maps: CoilSurfaceMapSet
): void {
  bindMetalPbr(pipeMat, maps.copperAlbedo, maps.copperRoughness, maps.copperNormal, maps.copperAo, {
    normalScale: new Vector2(0.9, 0.9),
    aoIntensity: 0.88,
    repeat: new Vector2(4, 1)
  })
  bindMetalPbr(valveMat, maps.copperAlbedo, maps.copperRoughness, maps.copperNormal, maps.copperAo, {
    normalScale: new Vector2(0.9, 0.9),
    aoIntensity: 0.88,
    repeat: new Vector2(2, 2)
  })
  pipeMat.color.set('#ffb868')
  pipeMat.envMapIntensity = 1.14
  valveMat.roughness = 0.16
  valveMat.color.set('#ffb868')
  valveMat.envMapIntensity = 1.14
}
