import { MathUtils, PerspectiveCamera, Vector3 } from 'three'
import type { PointerState } from '../interactions'

export function createCamera(width: number, height: number) {
  const camera = new PerspectiveCamera(38, width / height, 0.1, 200)
  camera.position.set(0, 1.05, 6.4)
  camera.lookAt(0, 0, 0)
  return camera
}

const lookTarget = new Vector3(0, 0, 0)

export function updateCamera(
  camera: PerspectiveCamera,
  pointer: PointerState,
  scroll: { signal: number; explosion: number; distral: number; cta: number }
) {
  const { signal, explosion, distral, cta } = scroll

  // intro: distant, calm dolly. signal: push in. explosion: kickback. distral: orbit slightly right.
  const baseZ = MathUtils.lerp(6.4, 5.6, signal)
  const breachKick = explosion * 0.45
  const distralOffset = MathUtils.lerp(0, -0.35, distral)

  camera.position.x = distralOffset + pointer.current.x * 0.18
  camera.position.y = 1.05 + pointer.current.y * 0.1 + signal * 0.05
  camera.position.z = baseZ + breachKick - cta * 0.12

  lookTarget.x = MathUtils.lerp(0, 0.18, distral)
  lookTarget.y = MathUtils.lerp(0, -0.05, distral)
  camera.lookAt(lookTarget)
}
