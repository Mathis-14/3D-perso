import {
  LinearFilter,
  LinearMipMapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  type WebGLRenderer
} from 'three'
import type { SceneTier } from '../environment/detectSceneTier'
import type { TeslaCoilMaterials } from './teslaCoilMaterials'

const TEXTURE_BASE = '/textures/coil'
const ANISOTROPY_CAP = 4

export interface CoilSurfaceMapSet {
  torusNormal: Texture
  torusAo: Texture
  copperNormal: Texture
  copperAo: Texture
  steelNormal: Texture
  steelAo: Texture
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

  return Promise.all([
    load(`${TEXTURE_BASE}/torus-brass-normal.png`),
    load(`${TEXTURE_BASE}/torus-brass-ao.png`),
    load(`${TEXTURE_BASE}/copper-band-normal.png`),
    load(`${TEXTURE_BASE}/copper-band-ao.png`),
    load(`${TEXTURE_BASE}/steel-cage-normal.png`),
    load(`${TEXTURE_BASE}/steel-cage-ao.png`)
  ])
    .then(([torusNormal, torusAo, copperNormal, copperAo, steelNormal, steelAo]) => {
      configureMap(torusNormal, renderer, NoColorSpace)
      configureMap(copperNormal, renderer, NoColorSpace)
      configureMap(steelNormal, renderer, NoColorSpace)
      configureMap(torusAo, renderer, NoColorSpace)
      configureMap(copperAo, renderer, NoColorSpace)
      configureMap(steelAo, renderer, NoColorSpace)

      torusNormal.repeat.set(8, 4)
      torusAo.repeat.set(8, 4)
      copperNormal.repeat.set(6, 1)
      copperAo.repeat.set(6, 1)
      steelNormal.repeat.set(3, 4)
      steelAo.repeat.set(3, 4)

      console.info('[hero] coil_maps_build_complete', {
        tier: 'full',
        duration_ms: Math.round(performance.now() - startedAt)
      })

      const dispose = () => {
        torusNormal.dispose()
        torusAo.dispose()
        copperNormal.dispose()
        copperAo.dispose()
        steelNormal.dispose()
        steelAo.dispose()
      }

      return {
        torusNormal,
        torusAo,
        copperNormal,
        copperAo,
        steelNormal,
        steelAo,
        dispose
      }
    })
    .catch((error) => {
      console.error('[hero] coil_maps_build_failed', { error })
      return null
    })
}

export function applyCoilSurfaceMaps(materials: TeslaCoilMaterials, maps: CoilSurfaceMapSet): void {
  materials.torus.normalMap = maps.torusNormal
  materials.torus.aoMap = maps.torusAo
  materials.torus.normalScale = new Vector2(1.2, 0.85)
  materials.torus.aoMapIntensity = 1.0

  materials.copper.normalMap = maps.copperNormal
  materials.copper.aoMap = maps.copperAo
  materials.copper.normalScale = new Vector2(1.0, 1.0)
  materials.copper.aoMapIntensity = 1.15

  for (const mat of [
    materials.steel,
    materials.platform,
    materials.cageSteel,
    materials.ringSteel,
    materials.legSteel,
    materials.finial
  ]) {
    mat.normalMap = maps.steelNormal
    mat.aoMap = maps.steelAo
    mat.normalScale = new Vector2(0.85, 0.85)
    mat.aoMapIntensity = 0.8
  }
}
