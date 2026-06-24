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

const GRID_COUNT = 360
const BG = '#0f1419'
const ACCENT = 0xfb923c

export interface OpenAlphaAccentScene {
  scene: Scene
  camera: PerspectiveCamera
  dispose: () => void
}

export function createOpenAlphaAccentScene(
  canvas: HTMLCanvasElement,
  camera: PerspectiveCamera
): OpenAlphaAccentScene {
  const renderer = createRenderer(canvas)
  const scene = new Scene()
  scene.background = new Color(BG)
  scene.fog = new FogExp2(BG, 0.032)

  const positions = new Float32Array(GRID_COUNT * 3)
  for (let i = 0; i < GRID_COUNT; i++) {
    const col = i % 24
    const row = Math.floor(i / 24)
    positions[i * 3] = (col - 11.5) * 1.1 + (Math.random() - 0.5) * 0.15
    positions[i * 3 + 1] = (row - 7.5) * 0.85 + (Math.random() - 0.5) * 0.12
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 3
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))

  const grid = new Points(
    geometry,
    new PointsMaterial({
      color: ACCENT,
      size: 0.05,
      transparent: true,
      opacity: 0.55,
      blending: AdditiveBlending,
      depthWrite: false
    })
  )
  scene.add(grid)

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
    grid.rotation.y = t * 0.012
    grid.position.y = Math.sin(t * 0.35) * 0.08
    renderer.render(scene, camera)
    frameId = window.requestAnimationFrame(animate)
  }

  frameId = window.requestAnimationFrame(animate)
  window.addEventListener('resize', resize)

  const dispose = () => {
    window.cancelAnimationFrame(frameId)
    window.removeEventListener('resize', resize)
    geometry.dispose()
    ;(grid.material as PointsMaterial).dispose()
    renderer.dispose()
  }

  return { scene, camera, dispose }
}

export type { WebGLRenderer }
