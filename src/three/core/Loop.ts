import { DepthTexture, MathUtils, UnsignedShortType, Vector2, type WebGLRenderer } from 'three'
import type { PerspectiveCamera } from 'three'
import type { ComposerHandles } from './Composer'
import { applyCameraShake, updateCamera } from './Camera'
import type { PointerState } from '../interactions'
import type { Stage } from '../scenes/Stage'

export interface AnimationLoop {
  stop: () => void
}

export interface ScrollState {
  progress: number
  signal: number
  explosion: number
  bright: number
  cta: number
  /** 0–1 from React click-charge; reset when scrolling back before the explosion band. */
  manualCharge: number
  /** One-shot: set by `hero:detonate-requested` so the coil explodes without scroll-only detonation. */
  detonateNow: boolean
}

function smoothBand(v: number, a: number, b: number) {
  return MathUtils.smoothstep(MathUtils.clamp((v - a) / (b - a), 0, 1), 0, 1)
}

export function startLoop(
  renderer: WebGLRenderer,
  camera: PerspectiveCamera,
  composer: ComposerHandles,
  stage: Stage,
  pointer: PointerState
): AnimationLoop {
  let frameId = 0
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Click-charge: React dispatches `hero:charge` / `hero:detonate-requested`; no hero phase reads scroll.
  let manualCharge = 0
  let pendingDetonate = false
  let detonationTime = -1
  const onHeroCharge = (ev: Event) => {
    const e = ev as CustomEvent<{ charge: number }>
    manualCharge = MathUtils.clamp(Number(e.detail?.charge ?? 0), 0, 1)
  }
  const onHeroDetonateRequested = () => {
    pendingDetonate = true
  }
  window.addEventListener('hero:charge', onHeroCharge)
  window.addEventListener('hero:detonate-requested', onHeroDetonateRequested)

  // ── Depth target for soft particles (T2.H).
  // We render the scene to a side render target with a DepthTexture attached, then feed
  // that depth to the spark shader before composer.render. One extra render pass.
  const viewport = new Vector2(renderer.domElement.width, renderer.domElement.height)
  let depthTexture: DepthTexture | null = null
  const enableSoftParticles = !reducedMotion && window.innerWidth >= 800
  if (enableSoftParticles) {
    depthTexture = new DepthTexture(viewport.x, viewport.y)
    depthTexture.type = UnsignedShortType
    // Attach to composer's input buffer so the RenderPass writes depth into it.
    // postprocessing's EffectComposer exposes inputBuffer on the instance.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const inputBuffer = (composer.composer as any).inputBuffer
    if (inputBuffer) inputBuffer.depthTexture = depthTexture
  }
  stage.setDepth(depthTexture, viewport, camera.near, camera.far)

  const onResize = () => {
    const w = renderer.domElement.width
    const h = renderer.domElement.height
    viewport.set(w, h)
    if (depthTexture) {
      depthTexture.image.width = w
      depthTexture.image.height = h
      depthTexture.needsUpdate = true
    }
    stage.setDepth(depthTexture, viewport, camera.near, camera.far)
  }
  window.addEventListener('resize', onResize)

  // ── Chroma snap one-shot (T1.D).
  // Stage notifies us when detonation fires; we run a 250ms squared-falloff envelope
  // on top of the existing smooth chroma ramp. Gated on reduced motion.
  let chromaPulseT0 = -10
  stage.onDetonate((time) => {
    chromaPulseT0 = time
    detonationTime = time
    window.dispatchEvent(new CustomEvent('hero:detonated', { detail: { time } }))
  })

  const animate = (timeMs: number) => {
    const time = timeMs * 0.001
    const detonateNow = pendingDetonate
    if (pendingDetonate) pendingDetonate = false
    const sinceDetonation = detonationTime < 0 ? -1 : time - detonationTime
    const bright = sinceDetonation < 0 ? 0 : smoothBand(sinceDetonation, 1.6, 2.8)
    const cta = bright > 0.98 ? smoothBand(window.scrollY, 120, 520) : 0
    const signal = smoothBand(manualCharge, 0.02, 0.48)
    const explosion = smoothBand(manualCharge, 0.62, 1)
    const scroll: ScrollState = {
      progress: MathUtils.clamp(manualCharge * 0.72 + bright * 0.18, 0, 1),
      signal,
      explosion,
      bright,
      cta,
      manualCharge,
      detonateNow
    }

    pointer.current.lerp(pointer.target, 0.06)

    stage.tick(time, scroll, pointer, reducedMotion)
    updateCamera(camera, pointer, scroll)
    applyCameraShake(camera, stage.shakeAmount(), time, reducedMotion)

    // chroma: smooth ramp during the breach band + one-shot snap pulse on detonation
    const explosionVisual = scroll.explosion * (1 - scroll.bright)
    const baseOffset = explosionVisual * 0.0035
    const since = time - chromaPulseT0
    const pulse =
      !reducedMotion && scroll.bright <= 0.02 && since >= 0 && since < 0.25
        ? (1 - since / 0.25) ** 2
        : 0
    const offset = baseOffset + pulse * 0.022
    composer.chroma.offset.set(offset, offset)

    // Fade the canvas as the bright phase takes over so the white wash + cards
    // are unobstructed. Skip rendering entirely once it is essentially invisible.
    const canvasFade = MathUtils.clamp((scroll.bright - 0.15) / 0.85, 0, 1)
    const canvasOpacity = Math.max(0, 1 - canvasFade * 1.05)
    renderer.domElement.style.opacity = canvasOpacity.toFixed(3)
    if (canvasOpacity > 0.01) {
      composer.composer.render()
      stage.renderOverlay(renderer)
    }

    frameId = window.requestAnimationFrame(animate)
  }

  frameId = window.requestAnimationFrame(animate)

  return {
    stop: () => {
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('hero:charge', onHeroCharge)
      window.removeEventListener('hero:detonate-requested', onHeroDetonateRequested)
    }
  }
}
