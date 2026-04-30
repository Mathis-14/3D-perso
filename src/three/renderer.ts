import { ACESFilmicToneMapping, SRGBColorSpace, WebGLRenderer } from 'three'

export function createRenderer(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({
    antialias: true,
    alpha: true,
    canvas,
    powerPreference: 'high-performance'
  })

  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.setClearColor(0x06070a, 1)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8))

  return renderer
}
