import { Color, MathUtils, Vector3 } from 'three'
import type { Material, PerspectiveCamera, WebGLRenderer } from 'three'
import type { PointerState } from './interactions'
import type { HeroScene } from './scene'

export interface AnimationLoop {
  stop: () => void
}

const clearIntro = new Color('#08090a')
const clearDistral = new Color('#121212')
const lookTarget = new Vector3(0.35, 0, 0)

export function startAnimationLoop(
  renderer: WebGLRenderer,
  camera: PerspectiveCamera,
  heroScene: HeroScene,
  pointer: PointerState
): AnimationLoop {
  let frameId = 0
  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const animate = (timeMs: number) => {
    const time = timeMs * 0.001
    const scrollProgress = getScrollProgress()
    const signal = smoothRange(scrollProgress, 0.2, 0.38)
    const explosion = isReducedMotion ? 1 : smoothRange(scrollProgress, 0.34, 0.5)
    const distral = smoothRange(scrollProgress, 0.5, 0.72)
    const cta = smoothRange(scrollProgress, 0.75, 0.95)

    pointer.current.lerp(pointer.target, 0.055)

    renderer.setClearColor(clearIntro.clone().lerp(clearDistral, signal * 0.8 + distral * 0.2), 1)

    updateMonolith(heroScene, time, pointer, signal, explosion)
    updateFragments(heroScene, time, explosion, distral, isReducedMotion)
    updateDistralWorld(heroScene, time, pointer, distral, cta)
    updateParticles(heroScene, time, signal, explosion, distral)
    updateCamera(camera, pointer, signal, distral, cta)

    renderer.render(heroScene.scene, camera)
    frameId = window.requestAnimationFrame(animate)
  }

  frameId = window.requestAnimationFrame(animate)

  return {
    stop: () => window.cancelAnimationFrame(frameId)
  }
}

function updateMonolith(
  heroScene: HeroScene,
  time: number,
  pointer: PointerState,
  signal: number,
  explosion: number
) {
  const monolithOpacity = MathUtils.clamp(1 - explosion * 1.35, 0, 1)
  setMaterialOpacity(heroScene.materials.monolith, monolithOpacity)

  heroScene.monolith.visible = monolithOpacity > 0.02
  heroScene.monolith.position.x = MathUtils.lerp(2.22, 1.92, signal)
  heroScene.monolith.position.y = 0.08 + Math.sin(time * 0.45) * 0.035
  heroScene.monolith.rotation.x = -0.08 + pointer.current.y * 0.055 + signal * 0.04
  heroScene.monolith.rotation.y = -0.36 + pointer.current.x * 0.1 - signal * 0.12
  heroScene.monolith.rotation.z = 0.06 + Math.sin(time * 0.22) * 0.018 + signal * 0.035
  heroScene.monolith.scale.setScalar(1 + signal * 0.035 - explosion * 0.18)
}

function updateFragments(
  heroScene: HeroScene,
  time: number,
  explosion: number,
  distral: number,
  isReducedMotion: boolean
) {
  const fragmentOpacity = isReducedMotion ? 0 : MathUtils.clamp(explosion * 1.8 - distral * 0.9, 0, 1)
  setMaterialOpacity(heroScene.materials.fragments, fragmentOpacity)

  heroScene.fragments.forEach((fragment, index) => {
    fragment.mesh.visible = fragmentOpacity > 0.02

    const burstPosition = new Vector3().lerpVectors(fragment.start, fragment.burst, easeOut(explosion))
    const finalPosition = new Vector3().lerpVectors(burstPosition, fragment.target, easeInOut(distral))
    fragment.mesh.position.copy(finalPosition)
    fragment.mesh.rotation.set(
      fragment.spin.x * time * (0.35 + explosion),
      fragment.spin.y * time * (0.3 + explosion),
      fragment.spin.z * time * (0.28 + explosion)
    )
    fragment.mesh.scale.setScalar(0.55 + explosion * 0.9 + Math.sin(time * 2 + index) * 0.03)
  })
}

function updateDistralWorld(
  heroScene: HeroScene,
  time: number,
  pointer: PointerState,
  distral: number,
  cta: number
) {
  const opacity = MathUtils.clamp(distral * 1.25, 0, 1)
  setMaterialOpacity(heroScene.materials.distral, opacity)
  heroScene.distralWorld.visible = opacity > 0.02
  heroScene.distralWorld.position.x = MathUtils.lerp(2.4, 0.72, easeOut(distral))
  heroScene.distralWorld.position.y = MathUtils.lerp(-0.2, 0.02, easeOut(distral))
  heroScene.distralWorld.rotation.x = -0.04 + pointer.current.y * 0.035
  heroScene.distralWorld.rotation.y = -0.18 + pointer.current.x * 0.07 + cta * 0.07
  heroScene.distralWorld.rotation.z = 0.02 + Math.sin(time * 0.35) * 0.012
  heroScene.distralWorld.scale.setScalar(MathUtils.lerp(0.86, 1.08, cta))
}

function updateParticles(
  heroScene: HeroScene,
  time: number,
  signal: number,
  explosion: number,
  distral: number
) {
  heroScene.field.rotation.y = time * 0.018 + signal * 0.28
  heroScene.field.rotation.x = signal * 0.08

  const positionArray = heroScene.fieldPositions.array
  if (!(positionArray instanceof Float32Array)) {
    return
  }

  for (let index = 0; index < positionArray.length; index += 3) {
    const baseX = heroScene.fieldBasePositions[index] ?? 0
    const baseY = heroScene.fieldBasePositions[index + 1] ?? 0
    const baseZ = heroScene.fieldBasePositions[index + 2] ?? 0
    const wave = Math.sin(time * 1.1 + index * 0.015) * (0.02 + explosion * 0.09)
    const breach = Math.sin(index * 0.12) * explosion * 0.65

    positionArray[index] = baseX + breach
    positionArray[index + 1] = baseY + wave + distral * Math.sin(index * 0.04) * 0.18
    positionArray[index + 2] = baseZ + explosion * Math.cos(index * 0.09) * 0.6
  }

  heroScene.fieldPositions.needsUpdate = true
}

function updateCamera(
  camera: PerspectiveCamera,
  pointer: PointerState,
  signal: number,
  distral: number,
  cta: number
) {
  camera.position.x = MathUtils.lerp(0, -0.32, distral) + pointer.current.x * 0.22
  camera.position.y = 1.25 + pointer.current.y * 0.14 + signal * 0.08
  camera.position.z = MathUtils.lerp(9.7, 7.55, distral) - cta * 0.25
  lookTarget.x = MathUtils.lerp(0.42, 0.2, distral)
  lookTarget.y = MathUtils.lerp(0, -0.02, distral)
  camera.lookAt(lookTarget)
}

function getScrollProgress() {
  const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
  return MathUtils.clamp(window.scrollY / scrollable, 0, 1)
}

function smoothRange(value: number, start: number, end: number) {
  return MathUtils.smoothstep(MathUtils.clamp((value - start) / (end - start), 0, 1), 0, 1)
}

function easeOut(value: number) {
  return 1 - Math.pow(1 - value, 3)
}

function easeInOut(value: number) {
  return value < 0.5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2
}

function setMaterialOpacity(materials: Material[], opacity: number) {
  materials.forEach((material) => {
    material.opacity = opacity
    material.transparent = true
    material.needsUpdate = true
  })
}
