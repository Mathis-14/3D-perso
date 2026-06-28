import {
  EquirectangularReflectionMapping,
  PMREMGenerator,
  type Texture,
  type WebGLRenderer
} from 'three'
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { SceneTier } from './detectSceneTier'

export const STAGE_ENV_INTENSITY_HDR = 0.56
export const STAGE_ENV_INTENSITY_ROOM_LITE = 0.6
/** Boot placeholder — keep close to HDR so prod never flashes grey studio if swap is slow. */
export const STAGE_ENV_INTENSITY_ROOM_PLACEHOLDER = 0.52
export const STAGE_ENV_INTENSITY_ROOM_FALLBACK = 0.52
export const STAGE_ENV_HDR_MAX_ATTEMPTS = 3

const HDR_PATH = '/env/workshop-studio-1k.hdr'

export type StageEnvironmentSource = 'hdr' | 'room'

export interface StageEnvironmentMap {
  texture: Texture
  source: StageEnvironmentSource
  intensity: number
  dispose: () => void
}

function buildRoomEnvironmentMap(
  renderer: WebGLRenderer,
  intensity: number
): StageEnvironmentMap {
  const pmrem = new PMREMGenerator(renderer)
  const roomEnvironment = new RoomEnvironment()
  const texture = pmrem.fromScene(roomEnvironment, 0.04).texture
  roomEnvironment.dispose()
  pmrem.dispose()

  return {
    texture,
    source: 'room',
    intensity,
    dispose: () => {
      texture.dispose()
    }
  }
}

export function createRoomEnvironmentMap(
  renderer: WebGLRenderer,
  intensity = STAGE_ENV_INTENSITY_ROOM_PLACEHOLDER
): StageEnvironmentMap {
  return buildRoomEnvironmentMap(renderer, intensity)
}

export function createLiteStageEnvironmentMap(
  renderer: WebGLRenderer
): StageEnvironmentMap {
  return buildRoomEnvironmentMap(renderer, STAGE_ENV_INTENSITY_ROOM_LITE)
}

function loadHdrStageEnvironmentMapOnce(
  renderer: WebGLRenderer,
  startedAt: number
): Promise<StageEnvironmentMap> {
  return new Promise((resolve, reject) => {
    const pmrem = new PMREMGenerator(renderer)
    const loader = new RGBELoader()

    loader.load(
      HDR_PATH,
      (hdr) => {
        hdr.mapping = EquirectangularReflectionMapping
        const texture = pmrem.fromEquirectangular(hdr).texture
        hdr.dispose()
        pmrem.dispose()

        console.info('[hero] stage_env_build_complete', {
          source: 'hdr',
          tier: 'full',
          duration_ms: Math.round(performance.now() - startedAt)
        })

        resolve({
          texture,
          source: 'hdr',
          intensity: STAGE_ENV_INTENSITY_HDR,
          dispose: () => {
            texture.dispose()
          }
        })
      },
      undefined,
      (error) => {
        pmrem.dispose()
        reject(error)
      }
    )
  })
}

export function loadHdrStageEnvironmentMap(
  renderer: WebGLRenderer,
  maxAttempts = STAGE_ENV_HDR_MAX_ATTEMPTS
): Promise<StageEnvironmentMap> {
  const startedAt = performance.now()
  console.info('[hero] stage_env_build_start', { source: 'hdr', tier: 'full', maxAttempts })

  const attemptLoad = (attempt: number): Promise<StageEnvironmentMap> =>
    loadHdrStageEnvironmentMapOnce(renderer, startedAt).catch((error) => {
      if (attempt >= maxAttempts) {
        console.error('[hero] stage_env_build_failed', {
          source: 'hdr',
          attempt,
          maxAttempts,
          error: String(error)
        })
        throw error
      }

      console.warn('[hero] stage_env_build_retry', {
        source: 'hdr',
        attempt,
        maxAttempts,
        error: String(error)
      })
      return new Promise((resolve) => {
        window.setTimeout(() => resolve(attemptLoad(attempt + 1)), 250 * attempt)
      })
    })

  return attemptLoad(1)
}

export function createInitialStageEnvironmentMap(
  renderer: WebGLRenderer,
  tier: SceneTier
): StageEnvironmentMap {
  if (tier === 'lite') {
    return createLiteStageEnvironmentMap(renderer)
  }
  return createRoomEnvironmentMap(renderer, STAGE_ENV_INTENSITY_ROOM_PLACEHOLDER)
}
