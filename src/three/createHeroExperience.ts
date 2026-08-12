import { createCamera } from './core/Camera'
import { createComposer } from './core/Composer'
import { startLoop } from './core/Loop'
import { createRenderer } from './core/Renderer'
import { createResizeHandler } from './core/Resize'
import { createPointerState } from './interactions'
import { createStage } from './scenes/Stage'
import { resolveHeroBootProfile } from './scenes/environment/detectExperienceTier'
import { loadHdrStageEnvironmentMap } from './scenes/environment/createStageEnvironment'
import { loadCoilSurfaceMaps } from './scenes/coil/createCoilSurfaceMaps'
import { loadWorkshopSurfaceMaps } from './scenes/environment/createWorkshopSurfaceMaps'
import { mountArcQA } from './scenes/lightning/arcQA'
import { markHero, measureHero, mountHeroPerf } from './perf/heroPerf'

declare global {
  interface Window {
    __heroCoilMapsReady?: boolean
    __heroStageEnvReady?: boolean
    __heroWorkshopMapsReady?: boolean
  }
}

/** Fail-open if async hero assets stall (missing textures, slow network). */
const HERO_ASSETS_BOOT_TIMEOUT_MS = 8000

function dispatchHeroAssetsReady(durationMs: number) {
  if (typeof window === 'undefined') return
  markHero('hero:assets-ready')
  measureHero('hero:boot→assets', 'hero:boot-start', 'hero:assets-ready')
  console.info('hero_assets_ready', { duration_ms: durationMs })
  window.dispatchEvent(new CustomEvent('hero:assets-ready'))
}

export function createHeroExperience(canvas: HTMLCanvasElement) {
  markHero('hero:boot-start')
  mountHeroPerf()
  let renderer: ReturnType<typeof createRenderer> | undefined
  let camera: ReturnType<typeof createCamera> | undefined
  let stage: ReturnType<typeof createStage> | undefined
  let composer: ReturnType<typeof createComposer> | undefined
  let pointer: ReturnType<typeof createPointerState> | undefined
  let stopResize: (() => void) | undefined
  let loop: ReturnType<typeof startLoop> | undefined
  let disposed = false
  let assetsReadyDispatched = false

  let hdrLoadGeneration = 0

  const markAssetsReady = (startedAt: number) => {
    if (disposed || assetsReadyDispatched) return
    assetsReadyDispatched = true
    dispatchHeroAssetsReady(Math.round(performance.now() - startedAt))
  }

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
    markHero('hero:import-done')
    const boot = resolveHeroBootProfile()
    renderer = createRenderer(canvas, boot.maxDpr)
    markHero('hero:webgl-ready')
    camera = createCamera(canvas.clientWidth || 1, canvas.clientHeight || 1)
    stage = createStage(renderer)
    markHero('hero:stage-sync-done')
    const bootStartedAt = performance.now()

    if (boot.loadMaps) {
      const generation = hdrLoadGeneration

      const hdrPromise = loadHdrStageEnvironmentMap(renderer)
        .then((environment) => {
          if (!disposed && generation === hdrLoadGeneration) {
            stage?.setStageEnvironment(environment)
          } else {
            environment.dispose()
          }
        })
        .catch((error) => {
          console.warn('[hero] stage_env_build_failed_using_placeholder', { error: String(error) })
        })
        .finally(() => {
          if (!disposed && typeof window !== 'undefined') {
            window.__heroStageEnvReady = true
            markHero('hero:hdr-done')
          }
        })

      const coilPromise = loadCoilSurfaceMaps(renderer, 'full')
        .then((maps) => {
          if (!disposed && maps) {
            stage?.applyCoilSurfaceMaps(maps)
          }
        })
        .finally(() => {
          if (!disposed && typeof window !== 'undefined') {
            window.__heroCoilMapsReady = true
            markHero('hero:coil-maps-done')
          }
        })

      const workshopPromise = loadWorkshopSurfaceMaps(renderer, 'full')
        .then((maps) => {
          if (!disposed && maps) {
            stage?.applyWorkshopSurfaceMaps(maps)
          }
        })
        .finally(() => {
          if (!disposed && typeof window !== 'undefined') {
            window.__heroWorkshopMapsReady = true
            markHero('hero:workshop-maps-done')
          }
        })

      void Promise.all([hdrPromise, coilPromise, workshopPromise]).then(() => {
        markAssetsReady(bootStartedAt)
      })

      window.setTimeout(() => {
        markAssetsReady(bootStartedAt)
      }, HERO_ASSETS_BOOT_TIMEOUT_MS)
    } else if (typeof window !== 'undefined') {
      window.__heroStageEnvReady = true
      window.__heroCoilMapsReady = true
      window.__heroWorkshopMapsReady = true
      markAssetsReady(bootStartedAt)
    }

    composer = createComposer(renderer, stage.scene, camera, { enableSmaa: boot.enableSmaa })
    pointer = createPointerState(canvas)
    stopResize = createResizeHandler(canvas, renderer, camera, composer.composer, boot.maxDpr)
    loop = startLoop(renderer, camera, composer, stage, pointer, {
      initialAssetsReady: assetsReadyDispatched,
    })
    if (process.env.NODE_ENV === 'development') mountArcQA()
  } catch (error) {
    dispose()
    throw error
  }

  return dispose
}
