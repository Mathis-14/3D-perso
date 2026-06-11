import { createCamera } from './core/Camera'
import { createComposer } from './core/Composer'
import { startLoop } from './core/Loop'
import { createRenderer } from './core/Renderer'
import { createResizeHandler } from './core/Resize'
import { createPointerState } from './interactions'
import { createStage } from './scenes/Stage'

export function createHeroExperience(canvas: HTMLCanvasElement) {
  const renderer = createRenderer(canvas)
  const camera = createCamera(canvas.clientWidth || 1, canvas.clientHeight || 1)
  const stage = createStage(renderer)
  const composer = createComposer(renderer, stage.scene, camera)
  const pointer = createPointerState(canvas)
  const stopResize = createResizeHandler(canvas, renderer, camera, composer.composer)
  const loop = startLoop(renderer, camera, composer, stage, pointer)

  return () => {
    loop.stop()
    stopResize()
    pointer.dispose()
    stage.dispose()
    composer.composer.dispose()
    renderer.dispose()
  }
}
