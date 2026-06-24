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
import type { PerspectiveCamera } from 'three'
import { createRenderer } from '@/three/core/Renderer'

const PARTICLE_COUNT = 280
const BG = '#faf6f0'
const ACCENT = 0xfa500f

export interface AnthropicVoodooAccentScene {
  scene: Scene
  camera: PerspectiveCamera
  dispose: () => void
}

export function createAnthropicVoodooAccentScene(
  canvas: HTMLCanvasElement,
  camera: PerspectiveCamera
): AnthropicVoodooAccentScene {
  const renderer = createRenderer(canvas)
  const scene = new Scene()
  scene.background = new Color(BG)
  scene.fog = new FogExp2(BG, 0.032)

  const positions = new Float32Array(PARTICLE_COUNT * 3)
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 24
    positions[i * 3 + 1] = (Math.random() - 0.5) * 14
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 3
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))

  const particles = new Points(
    geometry,
    new PointsMaterial({
      color: ACCENT,
      size: 0.08,
      transparent: true,
      opacity: 0.45,
      blending: AdditiveBlending,
      depthWrite: false
    })
  )
  scene.add(particles)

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
    particles.rotation.y = t * 0.012
    particles.rotation.x = Math.sin(t * 0.06) * 0.015
    renderer.render(scene, camera)
    frameId = window.requestAnimationFrame(animate)
  }

  frameId = window.requestAnimationFrame(animate)
  window.addEventListener('resize', resize)

  const dispose = () => {
    window.cancelAnimationFrame(frameId)
    window.removeEventListener('resize', resize)
    geometry.dispose()
    ;(particles.material as PointsMaterial).dispose()
    renderer.dispose()
  }

  return { scene, camera, dispose }
}
