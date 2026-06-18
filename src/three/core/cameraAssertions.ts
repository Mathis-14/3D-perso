import { CHARGE_CLICK_ANCHORS, WORKSHOP_PRESET } from './cameraConstants'

export const CAMERA_EPSILON = { z: 0.08, y: 0.02, x: 0.03, fov: 0.6 } as const

export const VOID_CLICK_ANCHORS = {
  idle: WORKSHOP_PRESET,
  0: CHARGE_CLICK_ANCHORS[0],
  3: CHARGE_CLICK_ANCHORS[3],
  6: CHARGE_CLICK_ANCHORS[6],
  12: CHARGE_CLICK_ANCHORS[12]
} as const

export function assertCameraPose(
  pose: { x: number; y: number; z: number; fov: number },
  anchor: { x: number; y: number; z: number; fov: number }
): boolean {
  return (
    Math.abs(pose.x - anchor.x) <= CAMERA_EPSILON.x &&
    Math.abs(pose.y - anchor.y) <= CAMERA_EPSILON.y &&
    Math.abs(pose.z - anchor.z) <= CAMERA_EPSILON.z &&
    Math.abs(pose.fov - anchor.fov) <= CAMERA_EPSILON.fov
  )
}
