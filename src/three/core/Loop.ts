import { Color, MathUtils, type WebGLRenderer } from 'three'
import type { PerspectiveCamera } from 'three'
import type { ComposerHandles } from './Composer'
import {
  applyCameraShake,
  computeCameraShakeMultiplier,
  updateCamera,
  type CameraScroll
} from './Camera'
import type { PointerState } from '../interactions'
import type { Stage } from '../scenes/Stage'
import { BLOOM_BASE_INTENSITY, BLOOM_OVERLOAD_RAMP } from './bloomConstants'
import {
  isLiteViewport,
  LITE_BLOOM_OVERLOAD_SCALE,
  LITE_CHROMA_SCALE
} from './liteTierConstants'
import {
  BRIGHT_RAMP_END,
  BRIGHT_RAMP_START,
  OVERLOAD_HOLD_END,
  REDUCED_BRIGHT_END,
  REDUCED_BRIGHT_START,
  REDUCED_OVERLOAD_END,
  REDUCED_UI_HANDOFF_AT,
  SPHERE_EFFECTIVE_COVERAGE_AT,
  UI_HANDOFF_AT,
  WHITE_SCREEN_FLASH_AT
} from './detonationTiming'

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
  /** Seconds since the 3D detonation. -1 before the burst starts. */
  sinceDetonation: number
  /** 0–1 electrical overload intensity envelope (dense arcs, bloom) before white handoff. */
  overload: number
}

function smoothBand(v: number, a: number, b: number) {
  return MathUtils.smoothstep(MathUtils.clamp((v - a) / (b - a), 0, 1), 0, 1)
}

const FLASH_PEAK_END = 0.16

// Must stay in sync with `.handoffCover` background (#fffaf5) in
// ImmersiveLanding.module.css — this clear is what the DOM cover fades over.
const flashClearColor = new Color('#fffaf5')
const prevClearColor = new Color()

function renderWhiteHandoffCover(renderer: WebGLRenderer) {
  const prevAutoClear = renderer.autoClear
  const prevClearAlpha = renderer.getClearAlpha()
  renderer.getClearColor(prevClearColor)

  renderer.setRenderTarget(null)
  renderer.setClearColor(flashClearColor, 1)
  renderer.clear(true, true, true)

  renderer.setClearColor(prevClearColor, prevClearAlpha)
  renderer.autoClear = prevAutoClear
}

function overloadEnvelope(sinceDetonation: number, reducedMotion: boolean): number {
  if (sinceDetonation < 0) return 0
  if (reducedMotion) {
    const rise = Math.min(1, sinceDetonation / 0.42)
    const tail = 1 - smoothBand(sinceDetonation, REDUCED_OVERLOAD_END * 0.88, REDUCED_OVERLOAD_END + 0.38)
    return MathUtils.clamp(rise * tail, 0, 1)
  }
  const rise = Math.min(1, sinceDetonation / 0.1)
  const tail = 1 - smoothBand(sinceDetonation, OVERLOAD_HOLD_END, OVERLOAD_HOLD_END + 0.48)
  return MathUtils.clamp(rise * tail, 0, 1)
}

function detonationProgress(
  sinceDetonation: number,
  reducedMotion: boolean
): { bright: number; overload: number; handoffReady: boolean } {
  if (sinceDetonation < 0) {
    return { bright: 0, overload: 0, handoffReady: false }
  }

  if (reducedMotion) {
    return {
      bright: smoothBand(sinceDetonation, REDUCED_BRIGHT_START, REDUCED_BRIGHT_END),
      overload: overloadEnvelope(sinceDetonation, true),
      handoffReady: sinceDetonation >= REDUCED_UI_HANDOFF_AT
    }
  }

  return {
    bright: smoothBand(sinceDetonation, BRIGHT_RAMP_START, BRIGHT_RAMP_END),
    overload: overloadEnvelope(sinceDetonation, false),
    handoffReady: sinceDetonation >= UI_HANDOFF_AT
  }
}

export interface StartLoopOptions {
  /** True when `hero:assets-ready` fired before the loop registered its listener (lite tier). */
  initialAssetsReady?: boolean
}

export function startLoop(
  renderer: WebGLRenderer,
  camera: PerspectiveCamera,
  composer: ComposerHandles,
  stage: Stage,
  pointer: PointerState,
  options: StartLoopOptions = {}
): AnimationLoop {
  let frameId = 0
  let loopSuspended = false
  let lastCanvasOpacity = 1
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let assetsReady = options.initialAssetsReady ?? false

  const onAssetsReady = () => {
    assetsReady = true
    loopSuspended = false
    scheduleFrame()
  }
  window.addEventListener('hero:assets-ready', onAssetsReady)

  const scheduleFrame = () => {
    if (frameId !== 0 || loopSuspended) return
    frameId = window.requestAnimationFrame(animate)
  }

  const suspendLoop = () => {
    if (frameId !== 0) {
      window.cancelAnimationFrame(frameId)
      frameId = 0
    }
    loopSuspended = true
  }

  const resumeLoopIfNeeded = () => {
    const handoffComplete = introKilledByFlash && lastCanvasOpacity <= 0.01
    if (document.hidden || handoffComplete) return
    loopSuspended = false
    scheduleFrame()
  }

  window.addEventListener('visibilitychange', resumeLoopIfNeeded)

  // Click-charge: React dispatches `hero:charge` / `hero:detonate-requested`; no hero phase reads scroll.
  let manualCharge = 0
  let pendingDetonate = false
  let detonationTime = -1
  let handoffDispatched = false
  let flashHandoffCovering = false
  let introKilledByFlash = false
  const onHeroCharge = (ev: Event) => {
    const e = ev as CustomEvent<{ charge: number }>
    manualCharge = MathUtils.clamp(Number(e.detail?.charge ?? 0), 0, 1)
  }
  const onHeroDetonateRequested = () => {
    pendingDetonate = true
  }
  const killIntroAfterUiCover = () => {
    if (!flashHandoffCovering || introKilledByFlash) return
    introKilledByFlash = true
    stage.killIntroForFlashHandoff()
    composer.chroma.offset.set(0, 0)
    composer.bloom.intensity = BLOOM_BASE_INTENSITY
    window.dispatchEvent(new CustomEvent('hero:intro-killed-by-flash'))
  }
  window.addEventListener('hero:charge', onHeroCharge)
  window.addEventListener('hero:detonate-requested', onHeroDetonateRequested)
  window.addEventListener('hero:ui-cover-ready', killIntroAfterUiCover)

  // ── Chroma snap one-shot (T1.D): delayed pulse aligned with white flash window.
  stage.onDetonate((time) => {
    detonationTime = time
    handoffDispatched = false
    flashHandoffCovering = false
    introKilledByFlash = false
    stage.scene.visible = true
    renderer.domElement.style.visibility = 'visible'
    window.dispatchEvent(new CustomEvent('hero:detonated', { detail: { time } }))
  })

  const animate = (timeMs: number) => {
    const time = timeMs * 0.001
    const detonateNow = pendingDetonate
    if (pendingDetonate) pendingDetonate = false
    const sinceDetonation = detonationTime < 0 ? -1 : time - detonationTime
    const detonation = detonationProgress(sinceDetonation, reducedMotion)
    const bright = detonation.bright
    const cta = reducedMotion
      ? 0
      : bright > 0.98
        ? smoothBand(window.scrollY, 120, 520)
        : 0
    const signal = smoothBand(manualCharge, 0.02, 0.48)
    const explosion = smoothBand(manualCharge, 0.62, 1)
    const scroll: ScrollState = {
      progress: MathUtils.clamp(manualCharge * 0.72 + bright * 0.18, 0, 1),
      signal,
      explosion,
      bright,
      cta,
      manualCharge,
      detonateNow,
      sinceDetonation,
      overload: detonation.overload
    }

    if (detonation.handoffReady && !handoffDispatched) {
      handoffDispatched = true
      window.dispatchEvent(new CustomEvent('hero:handoff-ready', { detail: { time } }))
    }

    // Once the sphere has become a full-screen handoff, ask React to place the
    // fully opaque portfolio above the canvas. Keep WebGL as white only until
    // React confirms that cover has committed, then the intro can be killed.
    const introLayerKillAt = reducedMotion ? REDUCED_BRIGHT_END : SPHERE_EFFECTIVE_COVERAGE_AT
    if (
      !flashHandoffCovering &&
      sinceDetonation >= introLayerKillAt
    ) {
      flashHandoffCovering = true
      composer.chroma.offset.set(0, 0)
      composer.bloom.intensity = BLOOM_BASE_INTENSITY
      window.dispatchEvent(new CustomEvent('hero:flash-covering', { detail: { time } }))
    }

    if (!assetsReady) {
      suspendLoop()
      return
    }

    if (!flashHandoffCovering) {
      pointer.current.lerp(pointer.target, 0.06)

      stage.tick(time, scroll, pointer, reducedMotion)

      const viewport = {
        width: renderer.domElement.clientWidth,
        height: renderer.domElement.clientHeight
      }
      const cameraScroll: CameraScroll = {
        signal,
        explosion,
        bright,
        cta,
        overload: scroll.overload,
        sinceDetonation,
        manualCharge: scroll.manualCharge
      }
      const shakeMult = computeCameraShakeMultiplier(cameraScroll, reducedMotion, viewport)
      updateCamera(camera, pointer, cameraScroll, reducedMotion, viewport)
      applyCameraShake(camera, stage.shakeAmount(), time, reducedMotion, shakeMult)

      const ob = reducedMotion ? scroll.overload * 0.38 : scroll.overload
      const liteViewport = isLiteViewport(viewport.width)
      const bloomRamp = BLOOM_OVERLOAD_RAMP * (liteViewport ? LITE_BLOOM_OVERLOAD_SCALE : 1)
      composer.bloom.intensity = BLOOM_BASE_INTENSITY + ob * bloomRamp

      // Chroma: breach ramp + split flash/overload pulses (flash stronger, overload subtler)
      const explosionVisual = scroll.explosion * (1 - scroll.bright)
      const baseOffset = explosionVisual * 0.0035
      const sinceDet = sinceDetonation
      const flashPulse =
        !reducedMotion && sinceDet >= WHITE_SCREEN_FLASH_AT && sinceDet < WHITE_SCREEN_FLASH_AT + FLASH_PEAK_END
          ? (1 - (sinceDet - WHITE_SCREEN_FLASH_AT) / FLASH_PEAK_END) ** 2
          : 0
      const overloadPulse =
        !reducedMotion && scroll.overload > 0.05 && scroll.overload < 0.98
          ? Math.sin(scroll.overload * Math.PI) * 0.006
          : 0
      const chromaScale = liteViewport ? LITE_CHROMA_SCALE : 1
      const offset = (baseOffset + flashPulse * 0.022 + overloadPulse * 0.010) * chromaScale
      composer.chroma.offset.set(offset, offset)
    }

    // Fade the canvas as the DOM portfolio is already coming up underneath it.
    // This keeps the flash composited over real content instead of an empty wash.
    const canvasFade = MathUtils.clamp(scroll.bright / 0.86, 0, 1)
    const canvasOpacity = Math.max(0, 1 - canvasFade)
    lastCanvasOpacity = canvasOpacity
    renderer.domElement.style.opacity = canvasOpacity.toFixed(3)
    renderer.domElement.style.visibility = introKilledByFlash && canvasOpacity <= 0.01 ? 'hidden' : 'visible'

    if (canvasOpacity > 0.01) {
      if (flashHandoffCovering) {
        renderWhiteHandoffCover(renderer)
      } else {
        composer.composer.render()
        stage.renderOverlay(renderer)
      }
    }

    if (document.hidden || (introKilledByFlash && canvasOpacity <= 0.01)) {
      suspendLoop()
      return
    }

    loopSuspended = false
    frameId = window.requestAnimationFrame(animate)
  }

  if (assetsReady) {
    scheduleFrame()
  }

  return {
    stop: () => {
      window.removeEventListener('hero:assets-ready', onAssetsReady)
      window.removeEventListener('visibilitychange', resumeLoopIfNeeded)
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('hero:charge', onHeroCharge)
      window.removeEventListener('hero:detonate-requested', onHeroDetonateRequested)
      window.removeEventListener('hero:ui-cover-ready', killIntroAfterUiCover)
    }
  }
}
