import type { PerspectiveCamera, WebGLRenderer } from 'three'
import type { PointerState } from './interactions'
import type { HeroScene } from './scene'

export interface AnimationLoop {
  stop: () => void
}

export function startAnimationLoop(
  renderer: WebGLRenderer,
  camera: PerspectiveCamera,
  heroScene: HeroScene,
  pointer: PointerState
): AnimationLoop {
  let frameId = 0
  const { scene, field, fieldPositions, core, lattice } = heroScene

  const animate = (timeMs: number) => {
    const time = timeMs * 0.001
    pointer.current.lerp(pointer.target, 0.055)

    core.rotation.x = time * 0.18 + pointer.current.y * 0.18
    core.rotation.y = time * 0.28 + pointer.current.x * 0.28
    lattice.rotation.x = -time * 0.12
    lattice.rotation.y = time * 0.2
    field.rotation.y = time * 0.025
    field.rotation.x = pointer.current.y * 0.06

    const positionArray = fieldPositions.array
    if (positionArray instanceof Float32Array) {
      for (let index = 1; index < positionArray.length; index += 3) {
        const wave = Math.sin(time * 0.9 + index * 0.015) * 0.0025
        positionArray[index] = (positionArray[index] ?? 0) + wave
      }
      fieldPositions.needsUpdate = true
    }

    camera.position.x = pointer.current.x * 0.55
    camera.position.y = 1.4 + pointer.current.y * 0.28
    camera.lookAt(0.6, 0, 0)

    renderer.render(scene, camera)
    frameId = window.requestAnimationFrame(animate)
  }

  frameId = window.requestAnimationFrame(animate)

  return {
    stop: () => window.cancelAnimationFrame(frameId)
  }
}
