import type { PerspectiveCamera, WebGLRenderer } from 'three'

export function createResizeHandler(
  canvas: HTMLCanvasElement,
  renderer: WebGLRenderer,
  camera: PerspectiveCamera
) {
  const resize = () => {
    const { clientWidth, clientHeight } = canvas
    const width = Math.max(clientWidth, 1)
    const height = Math.max(clientHeight, 1)

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  return () => observer.disconnect()
}
