import { PerspectiveCamera } from 'three'

export function createCamera(width: number, height: number) {
  const camera = new PerspectiveCamera(38, width / height, 0.1, 120)
  camera.position.set(0, 1.4, 12)
  return camera
}
