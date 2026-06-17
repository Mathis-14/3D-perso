import { createCamera } from './core/Camera'
import { createComposer } from './core/Composer'
import { startLoop } from './core/Loop'
import { createRenderer } from './core/Renderer'
import { createResizeHandler } from './core/Resize'
import { createPointerState } from './interactions'
import { createStage } from './scenes/Stage'
import { mountArcQA } from './scenes/lightning/arcQA'

export function createHeroExperience(canvas: HTMLCanvasElement) {
  let renderer: ReturnType<typeof createRenderer> | undefined
  let camera: ReturnType<typeof createCamera> | undefined
  let stage: ReturnType<typeof createStage> | undefined
  let composer: ReturnType<typeof createComposer> | undefined
  let pointer: ReturnType<typeof createPointerState> | undefined
  let stopResize: (() => void) | undefined
  let loop: ReturnType<typeof startLoop> | undefined

  const dispose = () => {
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
