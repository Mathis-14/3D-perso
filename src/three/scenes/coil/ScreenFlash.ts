import {
  AdditiveBlending,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  WebGLRenderer
} from 'three'

// Full-viewport additive white flash. Renders in its own scene with an orthographic
// camera so it overlays everything regardless of the main camera. The Loop calls
// `render(renderer)` after composer.render to draw it on top of the post chain.
export interface ScreenFlash {
  fire: (time: number) => void
  reset: () => void
  tick: (time: number, dt: number) => void
  render: (renderer: WebGLRenderer) => void
  isActive: () => boolean
  dispose: () => void
}

export function createScreenFlash(): ScreenFlash {
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const geom = new PlaneGeometry(2, 2)
  // slight cool tint at peak: cold electric flash -> warm bright handoff
  const mat = new MeshBasicMaterial({
    color: 0xeef4ff,
    transparent: true,
    opacity: 0,
    blending: AdditiveBlending,
    depthTest: false,
    depthWrite: false
  })
  const mesh = new Mesh(geom, mat)
  scene.add(mesh)

  let active = false
  let fireTime = 0
  const ATTACK = 0.04
  const HOLD = 0.1
  const DURATION = 0.95
  const PEAK = 0.72

  const fire: ScreenFlash['fire'] = (time) => {
    active = true
    fireTime = time
    mat.opacity = PEAK
  }

  const reset: ScreenFlash['reset'] = () => {
    active = false
    mat.opacity = 0
  }

  const tick: ScreenFlash['tick'] = (time, _dt) => {
    if (!active) return
    const elapsed = time - fireTime
    if (elapsed < ATTACK) {
      mat.opacity = (elapsed / ATTACK) * PEAK
      return
    }
    if (elapsed < ATTACK + HOLD) {
      mat.opacity = PEAK
      return
    }

    const t = Math.min((elapsed - ATTACK - HOLD) / (DURATION - ATTACK - HOLD), 1)
    mat.opacity = (1 - t) ** 1.8 * PEAK
    if (t >= 1) {
      mat.opacity = 0
      active = false
    }
  }

  const render: ScreenFlash['render'] = (renderer) => {
    if (!active || mat.opacity <= 0) return
    const prevAutoClear = renderer.autoClear
    renderer.autoClear = false
    renderer.render(scene, camera)
    renderer.autoClear = prevAutoClear
  }

  const dispose = () => {
    geom.dispose()
    mat.dispose()
  }

  return { fire, reset, tick, render, isActive: () => active, dispose }
}
