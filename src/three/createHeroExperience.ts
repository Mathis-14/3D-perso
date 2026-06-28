import { createCamera } from './core/Camera'
import { createComposer } from './core/Composer'
import { startLoop } from './core/Loop'
import { createRenderer } from './core/Renderer'
import { createResizeHandler } from './core/Resize'
import { createPointerState } from './interactions'
import { createStage } from './scenes/Stage'
import { detectSceneTier } from './scenes/environment/detectSceneTier'
import {
  createRoomEnvironmentMap,
  loadHdrStageEnvironmentMap,
  STAGE_ENV_INTENSITY_ROOM_FALLBACK
} from './scenes/environment/createStageEnvironment'
import { loadCoilSurfaceMaps } from './scenes/coil/createCoilSurfaceMaps'
import { loadWorkshopSurfaceMaps } from './scenes/environment/createWorkshopSurfaceMaps'
import { mountArcQA } from './scenes/lightning/arcQA'

declare global {
  interface Window {
    __heroCoilMapsReady?: boolean
    __heroStageEnvReady?: boolean
    __heroStageEnvSource?: 'hdr' | 'room' | 'room-fallback'
    __heroWorkshopMapsReady?: boolean
  }
}

export function createHeroExperience(canvas: HTMLCanvasElement) {
  let renderer: ReturnType<typeof createRenderer> | undefined
  let camera: ReturnType<typeof createCamera> | undefined
  let stage: ReturnType<typeof createStage> | undefined
  let composer: ReturnType<typeof createComposer> | undefined
  let pointer: ReturnType<typeof createPointerState> | undefined
  let stopResize: (() => void) | undefined
  let loop: ReturnType<typeof startLoop> | undefined
  let disposed = false

  let hdrLoadGeneration = 0

  const dispose = () => {
    disposed = true
    hdrLoadGeneration += 1
    loop?.stop()
    stopResize?.()
    pointer?.dispose()
    stage?.dispose()
    composer?.composer.dispose()
    renderer?.dispose()
  }

  try {
    renderer = createRenderer(canvas)
    camera = createCamera(canvas.clientWidth || 1, canvas.clientHeight || 1)
    stage = createStage(renderer)
    if (detectSceneTier() === 'full') {
      const generation = hdrLoadGeneration
      void loadHdrStageEnvironmentMap(renderer)
        .then((environment) => {
          if (!disposed && generation === hdrLoadGeneration) {
            stage?.setStageEnvironment(environment)
            if (typeof window !== 'undefined') {
              window.__heroStageEnvReady = true
              window.__heroStageEnvSource = environment.source
            }
          } else {
            environment.dispose()
          }
        })
        .catch((error) => {
          if (disposed || generation !== hdrLoadGeneration || !renderer || !stage) return
          console.warn('[hero] stage_env_hdr_fallback', { error: String(error) })
          const fallback = createRoomEnvironmentMap(renderer, STAGE_ENV_INTENSITY_ROOM_FALLBACK)
          stage.setStageEnvironment(fallback)
          if (typeof window !== 'undefined') {
            window.__heroStageEnvReady = true
            window.__heroStageEnvSource = 'room-fallback'
          }
        })

      void loadCoilSurfaceMaps(renderer, 'full').then((maps) => {
        if (!disposed && maps) {
          stage?.applyCoilSurfaceMaps(maps)
          if (typeof window !== 'undefined') {
            window.__heroCoilMapsReady = true
          }
        }
      })

      void loadWorkshopSurfaceMaps(renderer, 'full').then((maps) => {
        if (!disposed && maps) {
          stage?.applyWorkshopSurfaceMaps(maps)
        }
        if (!disposed && typeof window !== 'undefined') {
          window.__heroWorkshopMapsReady = true
        }
      })
    } else if (typeof window !== 'undefined') {
      window.__heroStageEnvReady = true
      window.__heroCoilMapsReady = true
      window.__heroWorkshopMapsReady = true
    }
    composer = createComposer(renderer, stage.scene, camera)
    pointer = createPointerState(canvas)
    stopResize = createResizeHandler(canvas, renderer, camera, composer.composer)
    loop = startLoop(renderer, camera, composer, stage, pointer)
    if (process.env.NODE_ENV === 'development') mountArcQA()
  } catch (error) {
    dispose()
    throw error
  }

  return dispose
}
