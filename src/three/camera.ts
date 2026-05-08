import { PerspectiveCamera } from 'three'

export function createCamera(width: number, height: number) {
  const camera = new PerspectiveCamera(42, width / height, 0.1, 120)
  camera.position.set(0, 1.25, 9.7)
  return camera
}
