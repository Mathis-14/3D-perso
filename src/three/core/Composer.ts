import { HalfFloatType, type PerspectiveCamera, type Scene, type WebGLRenderer } from 'three'
import {
  BlendFunction,
  BloomEffect,
  ChromaticAberrationEffect,
  EffectAttribute,
  EffectComposer,
  EffectPass,
  NoiseEffect,
  RenderPass,
  SMAAEffect,
  ToneMappingEffect,
  ToneMappingMode,
  VignetteEffect
} from 'postprocessing'
import { Vector2 } from 'three'
import {
  BLOOM_BASE_INTENSITY,
  BLOOM_LUMINANCE_SMOOTHING,
  BLOOM_LUMINANCE_THRESHOLD,
  BLOOM_RADIUS
} from './bloomConstants'

// SMAAEffect statically declares the DEPTH attribute, but in COLOR edge mode
// (without predication) it never samples depth. The flag makes the composer
// run a depth blit whose read/write attachments alias the same image —
// GL_INVALID_OPERATION spam on strict drivers. Strip the bit.
class SmaaColorEffect extends SMAAEffect {
  constructor() {
    super()
    this.setAttributes(this.getAttributes() & ~EffectAttribute.DEPTH)
  }
}

export interface ComposerHandles {
  composer: EffectComposer
  bloom: BloomEffect
  chroma: ChromaticAberrationEffect
  noise: NoiseEffect
  vignette: VignetteEffect
  smaa: SMAAEffect
  toneMapping: ToneMappingEffect
}

export function createComposer(
  renderer: WebGLRenderer,
  scene: Scene,
  camera: PerspectiveCamera,
  options: { enableSmaa?: boolean } = {}
): ComposerHandles {
  const enableSmaa = options.enableSmaa !== false
  const composer = new EffectComposer(renderer, { frameBufferType: HalfFloatType })
  composer.addPass(new RenderPass(scene, camera))

  const smaa = new SmaaColorEffect()

  const bloom = new BloomEffect({
    intensity: BLOOM_BASE_INTENSITY,
    luminanceThreshold: BLOOM_LUMINANCE_THRESHOLD,
    luminanceSmoothing: BLOOM_LUMINANCE_SMOOTHING,
    mipmapBlur: true,
    radius: BLOOM_RADIUS
  })

  const toneMapping = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC })

  const chroma = new ChromaticAberrationEffect({
    offset: new Vector2(0, 0),
    radialModulation: true,
    modulationOffset: 0.3
  })

  const noise = new NoiseEffect({ blendFunction: BlendFunction.OVERLAY })
  noise.blendMode.opacity.value = 0.12

  const vignette = new VignetteEffect({
    offset: 0.32,
    darkness: 0.7
  })

  // SMAA and ChromaticAberration are both convolution effects and cannot share
  // an EffectPass. SMAA runs in its own pass on the tone-mapped (LDR) image —
  // its edge detection works best there, and merging it into the HDR pass
  // triggers invalid depth blits. Chroma/noise/vignette operate display-referred.
  composer.addPass(new EffectPass(camera, bloom, toneMapping))
  if (enableSmaa) {
    composer.addPass(new EffectPass(camera, smaa))
  }
  composer.addPass(new EffectPass(camera, chroma, noise, vignette))

  return { composer, bloom, chroma, noise, vignette, smaa, toneMapping }
}
