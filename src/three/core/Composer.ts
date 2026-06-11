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
  camera: PerspectiveCamera
): ComposerHandles {
  const composer = new EffectComposer(renderer, { frameBufferType: HalfFloatType })
  composer.addPass(new RenderPass(scene, camera))

  const smaa = new SmaaColorEffect()

  // HDR-tuned: bolt cores sit at luminance ~4, so threshold 1 isolates true
  // emitters instead of lifting the grid/steel mid-tones.
  const bloom = new BloomEffect({
    intensity: 0.9,
    luminanceThreshold: 1.0,
    luminanceSmoothing: 0.3,
    mipmapBlur: true,
    radius: 0.8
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
  composer.addPass(new EffectPass(camera, smaa))
  composer.addPass(new EffectPass(camera, chroma, noise, vignette))

  return { composer, bloom, chroma, noise, vignette, smaa, toneMapping }
}
