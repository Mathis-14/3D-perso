import { MathUtils, PerspectiveCamera, Vector3 } from 'three'
import type { PointerState } from '../interactions'
import {
  CAMERA_LOOK_Y,
  CAMERA_LOOK_Y_BRIGHT,
  CHARGE_CLICK_ANCHORS,
  DETONATION_PULLBACK_DURATION_S,
  DETONATION_PULLBACK_Z,
  OVERLOAD_PRESET,
  VOID_PRESET,
  WORKSHOP_PRESET,
  WORKSHOP_SIGNAL_FADE_END,
  type CameraPose
} from './cameraConstants'

export type CameraScroll = {
  signal: number
  explosion: number
  bright: number
  cta: number
  overload: number
  sinceDetonation: number
  manualCharge: number
}

function lerpPose(a: CameraPose, b: CameraPose, t: number): CameraPose {
  const u = MathUtils.clamp(t, 0, 1)
  return {
    x: MathUtils.lerp(a.x, b.x, u),
    y: MathUtils.lerp(a.y, b.y, u),
    z: MathUtils.lerp(a.z, b.z, u),
    fov: MathUtils.lerp(a.fov, b.fov, u),
    lookAt: [
      MathUtils.lerp(a.lookAt[0], b.lookAt[0], u),
      MathUtils.lerp(a.lookAt[1], b.lookAt[1], u),
      MathUtils.lerp(a.lookAt[2], b.lookAt[2], u)
    ] as [number, number, number]
  }
}

/** Piecewise charge-path pose from MANIFEST click anchors (clicks 0 → 12). */
export function chargePathPose(manualCharge: number, explosion: number): CameraPose {
  const clicks = MathUtils.clamp(manualCharge, 0, 1) * 12
  let pose: CameraPose

  if (clicks <= 3) {
    pose = lerpPose(CHARGE_CLICK_ANCHORS[0], CHARGE_CLICK_ANCHORS[3], clicks / 3)
  } else if (clicks <= 6) {
    pose = lerpPose(CHARGE_CLICK_ANCHORS[3], CHARGE_CLICK_ANCHORS[6], (clicks - 3) / 3)
  } else {
    pose = lerpPose(CHARGE_CLICK_ANCHORS[6], CHARGE_CLICK_ANCHORS[12], (clicks - 6) / 6)
  }

  if (explosion > 0) {
    pose = lerpPose(pose, CHARGE_CLICK_ANCHORS[12], explosion * (1 - MathUtils.clamp(clicks / 12, 0, 1)))
  }

  return pose
}

export function createCamera(width: number, height: number) {
  const camera = new PerspectiveCamera(WORKSHOP_PRESET.fov, width / height, 0.1, 200)
  camera.position.set(WORKSHOP_PRESET.x, WORKSHOP_PRESET.y, WORKSHOP_PRESET.z)
  camera.lookAt(0, CAMERA_LOOK_Y, 0)
  return camera
}

const lookTarget = new Vector3(0, CAMERA_LOOK_Y, 0)

export function updateCamera(
  camera: PerspectiveCamera,
  pointer: PointerState,
  scroll: CameraScroll,
  reducedMotion: boolean,
  viewport?: { width: number; height: number }
): void {
  const { signal, explosion, bright, cta, overload, sinceDetonation, manualCharge } = scroll

  const width = viewport?.width ?? 1
  const height = viewport?.height ?? 1
  const isPortrait = height > width
  const isMobilePortrait = isPortrait && width <= 430

  if (reducedMotion) {
    if (sinceDetonation < 0) {
      camera.position.set(VOID_PRESET.x, VOID_PRESET.y, VOID_PRESET.z)
      lookTarget.set(0, CAMERA_LOOK_Y, 0)
      camera.lookAt(lookTarget)
      camera.fov = VOID_PRESET.fov
      camera.updateProjectionMatrix()
      return
    }

    const distralOffset = MathUtils.lerp(0, -0.35, bright)
    camera.position.set(distralOffset, VOID_PRESET.y, VOID_PRESET.z)
    lookTarget.x = MathUtils.lerp(0, 0.18, bright)
    lookTarget.y = MathUtils.lerp(CAMERA_LOOK_Y, CAMERA_LOOK_Y_BRIGHT, bright)
    lookTarget.z = 0
    camera.lookAt(lookTarget)
    camera.fov = MathUtils.lerp(VOID_PRESET.fov, WORKSHOP_PRESET.fov, bright)
    camera.updateProjectionMatrix()
    return
  }

  const chargePose = chargePathPose(manualCharge, explosion)
  const workshopBlend = 1 - MathUtils.smoothstep(signal, 0, WORKSHOP_SIGNAL_FADE_END)
  let pose = lerpPose(chargePose, WORKSHOP_PRESET, workshopBlend)

  if (overload > 0 && bright < 0.98) {
    const overloadPose: CameraPose = {
      ...OVERLOAD_PRESET,
      fov: MathUtils.lerp(OVERLOAD_PRESET.fovMin, OVERLOAD_PRESET.fovMax, overload)
    }
    pose = lerpPose(pose, overloadPose, overload * (1 - bright))
  }

  const detonationPullback =
    sinceDetonation >= 0 && sinceDetonation < DETONATION_PULLBACK_DURATION_S
      ? DETONATION_PULLBACK_Z * (1 - sinceDetonation / DETONATION_PULLBACK_DURATION_S)
      : 0

  const mobileZBias = isMobilePortrait ? 0.55 : 0
  const parallaxX = 0.06 * (overload > 0.3 ? 0.5 : 1) * (isPortrait ? 0.5 : 1)

  const distralOffset = MathUtils.lerp(0, -0.35, bright)
  camera.position.x = distralOffset + pointer.current.x * parallaxX + pose.x
  camera.position.y = pose.y + pointer.current.y * 0.04
  camera.position.z = pose.z + detonationPullback + mobileZBias - cta * 0.12

  lookTarget.x = MathUtils.lerp(pose.lookAt[0], 0.18, bright)
  lookTarget.y = MathUtils.lerp(pose.lookAt[1], CAMERA_LOOK_Y_BRIGHT, bright)
  lookTarget.z = pose.lookAt[2]
  camera.lookAt(lookTarget)

  const portraitFovBoost = isPortrait ? 2 : 0
  const fov = MathUtils.clamp(pose.fov + bright * 2 + portraitFovBoost, VOID_PRESET.fov, WORKSHOP_PRESET.fov + 2)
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
      ? 0.85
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
