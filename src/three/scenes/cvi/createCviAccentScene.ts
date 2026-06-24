import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  FogExp2,
  GridHelper,
  Points,
  PointsMaterial,
  Scene
} from 'three'
import type { PerspectiveCamera, WebGLRenderer } from 'three'
import { createRenderer } from '@/three/core/Renderer'

const GRID_SIZE = 24
const PARTICLE_COUNT = 480
const BG = '#0a0a0c'

/** Approximate viridis stops for particle coloring. */
const VIRIDIS = ['#440154', '#31688e', '#35b779', '#fde725'] as const

function viridisColor(t: number): number {
  const clamped = Math.max(0, Math.min(1, t))
  const idx = clamped * (VIRIDIS.length - 1)
  const lo = Math.floor(idx)
  const hi = Math.min(VIRIDIS.length - 1, lo + 1)
  const f = idx - lo
  const c0 = new Color(VIRIDIS[lo] ?? VIRIDIS[0])
  const c1 = new Color(VIRIDIS[hi] ?? VIRIDIS[VIRIDIS.length - 1])
  return c0.lerp(c1, f).getHex()
}

function surfaceHeight(x: number, z: number, t: number): number {
  const r = Math.sqrt(x * x + z * z)
  return Math.sin(x * 0.55 + t * 0.4) * 0.35 + Math.cos(z * 0.45 - t * 0.3) * 0.28 + Math.exp(-r * 0.18) * 0.5
}

export interface CviAccentScene {
  scene: Scene
  camera: PerspectiveCamera
  dispose: () => void
}

export function createCviAccentScene(
  canvas: HTMLCanvasElement,
  camera: PerspectiveCamera
): CviAccentScene {
  const renderer = createRenderer(canvas)
  const scene = new Scene()
  scene.background = new Color(BG)
  scene.fog = new FogExp2(BG, 0.032)

  const grid = new GridHelper(GRID_SIZE, GRID_SIZE, 0x31688e, 0x1a1a22)
  grid.position.y = -1.2
  grid.rotation.x = 0.08
  scene.add(grid)

  const positions = new Float32Array(PARTICLE_COUNT * 3)
  const colors = new Float32Array(PARTICLE_COUNT * 3)
  const baseX = new Float32Array(PARTICLE_COUNT)
  const baseZ = new Float32Array(PARTICLE_COUNT)

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const x = (Math.random() - 0.5) * 14
    const z = (Math.random() - 0.5) * 10
    baseX[i] = x
    baseZ[i] = z
    const y = surfaceHeight(x, z, 0)
    positions[i * 3] = x
    positions[i * 3 + 1] = y
    positions[i * 3 + 2] = z
    const c = new Color(viridisColor((y + 0.4) / 1.2))
    colors[i * 3] = c.r
    colors[i * 3 + 1] = c.g
    colors[i * 3 + 2] = c.b
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('color', new BufferAttribute(colors, 3))

  const particles = new Points(
    geometry,
    new PointsMaterial({
      size: 0.07,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: AdditiveBlending,
      depthWrite: false
    })
  )
  scene.add(particles)

  camera.position.set(0, 2.4, 9)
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

  const posAttr = geometry.getAttribute('position') as BufferAttribute

  const animate = () => {
    const t = performance.now() * 0.001 - start
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const x = baseX[i] ?? 0
      const z = baseZ[i] ?? 0
      const y = surfaceHeight(x, z, t)
      posAttr.setY(i, y)
    }
    posAttr.needsUpdate = true
    particles.rotation.y = t * 0.012
    grid.rotation.y = t * 0.006
    renderer.render(scene, camera)
    frameId = window.requestAnimationFrame(animate)
  }

  frameId = window.requestAnimationFrame(animate)
  window.addEventListener('resize', resize)

  const dispose = () => {
    window.cancelAnimationFrame(frameId)
    window.removeEventListener('resize', resize)
    grid.geometry.dispose()
    ;(grid.material as { dispose?: () => void }).dispose?.()
    geometry.dispose()
    ;(particles.material as PointsMaterial).dispose()
    renderer.dispose()
  }

  return { scene, camera, dispose }
}

export type { WebGLRenderer }
