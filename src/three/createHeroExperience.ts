import { startAnimationLoop } from './animation'
import { createCamera } from './camera'
import { createPointerState } from './interactions'
import { createRenderer } from './renderer'
import { createResizeHandler } from './resize'
import { createHeroScene } from './scene'

export function createHeroExperience(canvas: HTMLCanvasElement) {
  const renderer = createRenderer(canvas)
  const camera = createCamera(canvas.clientWidth || 1, canvas.clientHeight || 1)
  const heroScene = createHeroScene()
  const pointer = createPointerState(canvas)
  const stopResize = createResizeHandler(canvas, renderer, camera)
  const animationLoop = startAnimationLoop(renderer, camera, heroScene, pointer)

  return () => {
    animationLoop.stop()
    stopResize()
    pointer.dispose()
    heroScene.dispose()
    renderer.dispose()
  }
}
