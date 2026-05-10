import type { PerspectiveCamera, WebGLRenderer } from 'three'
import type { EffectComposer } from 'postprocessing'

export function createResizeHandler(
  canvas: HTMLCanvasElement,
  renderer: WebGLRenderer,
  camera: PerspectiveCamera,
  composer: EffectComposer
) {
  const sync = () => {
    const width = canvas.clientWidth || window.innerWidth
    const height = canvas.clientHeight || window.innerHeight
    renderer.setSize(width, height, false)
    composer.setSize(width, height)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }

  sync()
  window.addEventListener('resize', sync)
  return () => window.removeEventListener('resize', sync)
}
