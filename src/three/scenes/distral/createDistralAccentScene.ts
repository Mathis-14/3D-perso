import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  FogExp2,
  Points,
  PointsMaterial,
  Scene
} from 'three'
import type { PerspectiveCamera, WebGLRenderer } from 'three'
import { createRenderer } from '@/three/core/Renderer'

const STAR_COUNT = 420
const BG = '#0a0a0c'

export interface DistralAccentScene {
  scene: Scene
  camera: PerspectiveCamera
  dispose: () => void
}

export function createDistralAccentScene(
  canvas: HTMLCanvasElement,
  camera: PerspectiveCamera
): DistralAccentScene {
  const renderer = createRenderer(canvas)
  const scene = new Scene()
  scene.background = new Color(BG)
  scene.fog = new FogExp2(BG, 0.028)

  const positions = new Float32Array(STAR_COUNT * 3)
  for (let i = 0; i < STAR_COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 28
    positions[i * 3 + 1] = (Math.random() - 0.5) * 16
    positions[i * 3 + 2] = (Math.random() - 0.5) * 12 - 4
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))

  const stars = new Points(
    geometry,
    new PointsMaterial({
      color: 0xffffff,
      size: 0.06,
      transparent: true,
      opacity: 0.65,
      blending: AdditiveBlending,
      depthWrite: false
    })
  )
  scene.add(stars)

  camera.position.set(0, 0, 6)
  camera.lookAt(0, 0, 0)

  let frameId = 0
  const start = performance.now() * 0.001

  const resize = () => {
    const w = canvas.clientWidth || 1
    const h = canvas.clientHeight || 1
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }

  resize()

  const animate = () => {
    const t = performance.now() * 0.001 - start
    stars.rotation.y = t * 0.015
    stars.rotation.x = Math.sin(t * 0.08) * 0.02
    renderer.render(scene, camera)
    frameId = window.requestAnimationFrame(animate)
  }

  frameId = window.requestAnimationFrame(animate)
  window.addEventListener('resize', resize)

  const dispose = () => {
    window.cancelAnimationFrame(frameId)
    window.removeEventListener('resize', resize)
    geometry.dispose()
    ;(stars.material as PointsMaterial).dispose()
    renderer.dispose()
  }

  return { scene, camera, dispose }
}

export type { WebGLRenderer }
