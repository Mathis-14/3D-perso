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
  scroll: { signal: number; explosion: number; distral: number; cta: number }
) {
  const { signal, explosion, distral, cta } = scroll

  // intro: pulled back so the coil sits comfortably centered. signal: push in slightly.
  // explosion: kickback. distral: orbit slightly right.
  const baseZ = MathUtils.lerp(7.2, 6.4, signal)
  const breachKick = explosion * 0.45
  const distralOffset = MathUtils.lerp(0, -0.35, distral)

  // pointer parallax kept very subtle so the coil reads as centered when the mouse moves
  camera.position.x = distralOffset + pointer.current.x * 0.06
  camera.position.y = 1.0 + pointer.current.y * 0.04 + signal * 0.05
  camera.position.z = baseZ + breachKick - cta * 0.12

  lookTarget.x = MathUtils.lerp(0, 0.18, distral)
  lookTarget.y = MathUtils.lerp(0.4, 0.35, distral)
  camera.lookAt(lookTarget)
}
