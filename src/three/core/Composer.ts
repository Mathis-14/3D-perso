import { HalfFloatType, type PerspectiveCamera, type Scene, type WebGLRenderer } from 'three'
import {
  BlendFunction,
  BloomEffect,
  ChromaticAberrationEffect,
  EffectComposer,
  EffectPass,
  NoiseEffect,
  RenderPass,
  VignetteEffect
} from 'postprocessing'
import { Vector2 } from 'three'

export interface ComposerHandles {
  composer: EffectComposer
  bloom: BloomEffect
  chroma: ChromaticAberrationEffect
  noise: NoiseEffect
  vignette: VignetteEffect
}

export function createComposer(
  renderer: WebGLRenderer,
  scene: Scene,
  camera: PerspectiveCamera
): ComposerHandles {
  const composer = new EffectComposer(renderer, { frameBufferType: HalfFloatType })
  composer.addPass(new RenderPass(scene, camera))

  const bloom = new BloomEffect({
    intensity: 1.6,
    luminanceThreshold: 0.55,
    luminanceSmoothing: 0.22,
    mipmapBlur: true,
    radius: 0.72
  })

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

  composer.addPass(new EffectPass(camera, bloom, chroma, noise, vignette))

  return { composer, bloom, chroma, noise, vignette }
}
