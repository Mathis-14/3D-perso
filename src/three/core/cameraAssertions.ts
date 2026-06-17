export const CAMERA_EPSILON = { z: 0.08, y: 0.02, x: 0.03, fov: 0.6 } as const

export const VOID_CLICK_ANCHORS = {
  0: { x: 0, y: 1.0, z: 7.2, fov: 36, lookAt: [0, 0.4, 0] as const },
  6: { x: 0, y: 1.05, z: 6.4, fov: 37, lookAt: [0, 0.4, 0] as const },
  12: { x: 0, y: 1.05, z: 6.85, fov: 37, lookAt: [0, 0.4, 0] as const }
} as const

export function assertCameraPose(
  pose: { x: number; y: number; z: number; fov: number },
  anchor: (typeof VOID_CLICK_ANCHORS)[keyof typeof VOID_CLICK_ANCHORS]
): boolean {
  return (
    Math.abs(pose.x - anchor.x) <= CAMERA_EPSILON.x &&
    Math.abs(pose.y - anchor.y) <= CAMERA_EPSILON.y &&
    Math.abs(pose.z - anchor.z) <= CAMERA_EPSILON.z &&
    Math.abs(pose.fov - anchor.fov) <= CAMERA_EPSILON.fov
  )
}
