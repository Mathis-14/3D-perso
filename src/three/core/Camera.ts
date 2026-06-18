import { MathUtils, PerspectiveCamera, Vector3 } from 'three'
import type { PointerState } from '../interactions'

export type CameraScroll = {
  signal: number
  explosion: number
  bright: number
  cta: number
  overload: number
  sinceDetonation: number
  manualCharge: number
}

const VOID_PRESET = {
  baseZ: 7.2,
  pushZ: 6.4,
  fovMin: 36,
  fovMax: 42,
  lookY: 0.4,
  lookYBright: 0.35,
  overloadSettleZ: 0.1
} as const

export function createCamera(width: number, height: number) {
  const camera = new PerspectiveCamera(VOID_PRESET.fovMin, width / height, 0.1, 200)
  camera.position.set(0, 1.0, VOID_PRESET.baseZ)
  camera.lookAt(0, VOID_PRESET.lookY, 0)
  return camera
}

const lookTarget = new Vector3(0, VOID_PRESET.lookY, 0)

export function updateCamera(
  camera: PerspectiveCamera,
  pointer: PointerState,
  scroll: CameraScroll,
  reducedMotion: boolean,
  viewport?: { width: number; height: number }
): void {
  const { signal, explosion, bright, cta, overload, sinceDetonation } = scroll

  const width = viewport?.width ?? 1
  const height = viewport?.height ?? 1
  const isPortrait = height > width
  const isMobilePortrait = isPortrait && width <= 430

  if (reducedMotion) {
    if (sinceDetonation < 0) {
      camera.position.set(0, 1.0, VOID_PRESET.baseZ)
      lookTarget.set(0, VOID_PRESET.lookY, 0)
      camera.lookAt(lookTarget)
      camera.fov = VOID_PRESET.fovMin
      camera.updateProjectionMatrix()
      return
    }

    const distralOffset = MathUtils.lerp(0, -0.35, bright)
    camera.position.set(distralOffset, 1.0, VOID_PRESET.baseZ)
    lookTarget.x = MathUtils.lerp(0, 0.18, bright)
    lookTarget.y = MathUtils.lerp(VOID_PRESET.lookY, VOID_PRESET.lookYBright, bright)
    lookTarget.z = 0
    camera.lookAt(lookTarget)
    camera.fov = MathUtils.lerp(VOID_PRESET.fovMin, VOID_PRESET.fovMax, bright)
    camera.updateProjectionMatrix()
    return
  }

  const baseZ = MathUtils.lerp(VOID_PRESET.baseZ, VOID_PRESET.pushZ, signal)
  const breachKick = explosion * (1 - bright) * 0.45
  const detonationPullback =
    sinceDetonation >= 0 && sinceDetonation < 0.3 ? 0.25 * (1 - sinceDetonation / 0.3) : 0
  const overloadSettle = MathUtils.lerp(0, VOID_PRESET.overloadSettleZ, overload * (1 - bright))
  const mobileZBias = isMobilePortrait ? 0.55 : 0
  const parallaxX = 0.06 * (overload > 0.3 ? 0.5 : 1) * (isPortrait ? 0.5 : 1)

  const distralOffset = MathUtils.lerp(0, -0.35, bright)
  camera.position.x = distralOffset + pointer.current.x * parallaxX
  camera.position.y = 1.0 + pointer.current.y * 0.04 + signal * 0.05
  camera.position.z =
    baseZ + breachKick + detonationPullback + overloadSettle + mobileZBias - cta * 0.12

  lookTarget.x = MathUtils.lerp(0, 0.18, bright)
  lookTarget.y = MathUtils.lerp(VOID_PRESET.lookY, VOID_PRESET.lookYBright, bright)
  lookTarget.z = 0
  camera.lookAt(lookTarget)

  const fov = MathUtils.clamp(
    VOID_PRESET.fovMin + signal * 1 + overload * 2 + bright * 2 + (isPortrait ? 2 : 0),
    VOID_PRESET.fovMin,
    VOID_PRESET.fovMax
  )
  camera.fov = fov
  camera.updateProjectionMatrix()
}

export function computeCameraShakeMultiplier(
  scroll: CameraScroll,
  reducedMotion: boolean,
  viewport: { width: number; height: number }
): number {
  if (reducedMotion) return 0

  let mult =
    scroll.sinceDetonation >= 0 && scroll.sinceDetonation < 0.75
      ? 1.2
      : scroll.overload > 0.05
        ? MathUtils.lerp(1.0, 0.6, scroll.overload)
        : 0.35 + scroll.explosion * 0.65

  if (scroll.sinceDetonation >= 4.3) mult = 0
  if (scroll.bright > 0.1) mult *= MathUtils.lerp(1, 0.3, scroll.bright)
  if (viewport.height > viewport.width) mult *= 0.75

  return mult
}

// True camera shake. Call AFTER updateCamera so this perturbs the final transform.
// `amount` is a unitless [0,1] envelope (decays externally). `time` provides phase.
// Pseudo 1/f noise via summed sines + a small rotation jitter. No-op if reduced motion.
export function applyCameraShake(
  camera: PerspectiveCamera,
  amount: number,
  time: number,
  reducedMotion: boolean,
  multiplier = 1
) {
  if (reducedMotion || amount <= 0) return
  const a = amount * multiplier
  if (a <= 0) return
  // 1/f-ish noise: 3 octaves of sine on each axis with prime-ish frequencies
  const nx =
    Math.sin(time * 27.3) * 0.5 +
    Math.sin(time * 51.7 + 1.7) * 0.25 +
    Math.sin(time * 88.1 + 3.1) * 0.125
  const ny =
    Math.sin(time * 31.7 + 0.9) * 0.5 +
    Math.sin(time * 63.9 + 2.4) * 0.25 +
    Math.sin(time * 96.4 + 4.8) * 0.125
  camera.position.x += nx * a * 0.12
  camera.position.y += ny * a * 0.08

  // small rotation jitter applied after lookAt so it reads as a hand-held shock
  camera.rotation.x += ny * a * 0.012
  camera.rotation.y += nx * a * 0.012
  camera.rotation.z += Math.sin(time * 41.2) * a * 0.006
}
