import { MathUtils } from 'three'
import type { PerspectiveCamera } from 'three'
import type { ComposerHandles } from './Composer'
import { updateCamera } from './Camera'
import type { PointerState } from '../interactions'
import type { Stage } from '../scenes/Stage'

export interface AnimationLoop {
  stop: () => void
}

export interface ScrollState {
  progress: number
  signal: number
  explosion: number
  distral: number
  cta: number
}

function readScroll(): ScrollState {
  const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
  const progress = MathUtils.clamp(window.scrollY / scrollable, 0, 1)
  return {
    progress,
    signal: smoothBand(progress, 0.2, 0.4),
    // explosion fires AFTER the title reveal — gives breach choreography its own window
    explosion: smoothBand(progress, 0.66, 0.78),
    // distral pushed past explosion: monitor rises once the coil has breached
    distral: smoothBand(progress, 0.78, 0.9),
    cta: smoothBand(progress, 0.92, 0.98)
  }
}

function smoothBand(v: number, a: number, b: number) {
  return MathUtils.smoothstep(MathUtils.clamp((v - a) / (b - a), 0, 1), 0, 1)
}

export function startLoop(
  camera: PerspectiveCamera,
  composer: ComposerHandles,
  stage: Stage,
  pointer: PointerState
): AnimationLoop {
  let frameId = 0
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const animate = (timeMs: number) => {
    const time = timeMs * 0.001
    const scroll = readScroll()

    pointer.current.lerp(pointer.target, 0.06)

    stage.tick(time, scroll, pointer, reducedMotion)
    updateCamera(camera, pointer, scroll)

    // chroma pulse during the breach
    composer.chroma.offset.set(scroll.explosion * 0.0035, scroll.explosion * 0.0035)

    composer.composer.render()
    frameId = window.requestAnimationFrame(animate)
  }

  frameId = window.requestAnimationFrame(animate)

  return { stop: () => window.cancelAnimationFrame(frameId) }
}
