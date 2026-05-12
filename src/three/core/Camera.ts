import { MathUtils, PerspectiveCamera, Vector3 } from 'three'
import type { PointerState } from '../interactions'

export function createCamera(width: number, height: number) {
  const camera = new PerspectiveCamera(36, width / height, 0.1, 200)
  camera.position.set(0, 1.0, 7.2)
  camera.lookAt(0, 0.4, 0)
  return camera
}

const lookTarget = new Vector3(0, 0.4, 0)

export function updateCamera(
  camera: PerspectiveCamera,
  pointer: PointerState,
  scroll: { signal: number; explosion: number; bright: number; cta: number }
) {
  const { signal, explosion, bright, cta } = scroll

  // intro: pulled back so the coil sits comfortably centered. signal: push in slightly.
  // explosion: kickback. bright: orbit slightly right as the project section takes over.
  const baseZ = MathUtils.lerp(7.2, 6.4, signal)
  const breachKick = explosion * (1 - bright) * 0.45
  const distralOffset = MathUtils.lerp(0, -0.35, bright)

  // pointer parallax kept very subtle so the coil reads as centered when the mouse moves
  camera.position.x = distralOffset + pointer.current.x * 0.06
  camera.position.y = 1.0 + pointer.current.y * 0.04 + signal * 0.05
  camera.position.z = baseZ + breachKick - cta * 0.12

  lookTarget.x = MathUtils.lerp(0, 0.18, bright)
  lookTarget.y = MathUtils.lerp(0.4, 0.35, bright)
  camera.lookAt(lookTarget)
}

// True camera shake. Call AFTER updateCamera so this perturbs the final transform.
// `amount` is a unitless [0,1] envelope (decays externally). `time` provides phase.
// Pseudo 1/f noise via summed sines + a small rotation jitter. No-op if reduced motion.
export function applyCameraShake(
  camera: PerspectiveCamera,
  amount: number,
  time: number,
  reducedMotion: boolean
) {
  if (reducedMotion || amount <= 0) return
  const a = amount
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
