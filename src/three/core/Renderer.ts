import { NoToneMapping, SRGBColorSpace, WebGLRenderer } from 'three'

export function createRenderer(canvas: HTMLCanvasElement, maxPixelRatio = 1.8) {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
    stencil: false,
    depth: true
  })

  renderer.outputColorSpace = SRGBColorSpace
  // Tone mapping happens in the composer (ToneMappingEffect/ACES). Keep the
  // renderer at NoToneMapping or the curve would be applied twice.
  renderer.toneMapping = NoToneMapping
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxPixelRatio))

  return renderer
}
