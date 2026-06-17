import {
  DynamicDrawUsage,
  Euler,
  Group,
  InstancedMesh,
  MathUtils,
  Matrix4,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  Vector3
} from 'three'
import { PAPERS_FADE_END } from '../../core/detonationTiming'

export interface ElectrostaticPapers {
  group: Group
  fire: (origin: Vector3, time: number) => void
  reset: () => void
  tick: (
    time: number,
    dt: number,
    age: number,
    overload: number,
    bright: number,
    sceneDissolved: boolean,
    reducedMotion: boolean
  ) => void
  dispose: () => void
}

interface PaperInstance {
  orbitRadius: number
  orbitPhase: number
  orbitSpeed: number
  yOffset: number
  flutterPhase: number
  scale: number
  spawnDelay: number
  pitch: number
  roll: number
}

const PAPER_COUNT = 64
const PAPERS_SPAWN_OVERLOAD = 0.6
const PAPERS_FADE_START = 3.6

const PAPER_COLOR = '#e8e4dc'
const FIELD_EDGE_COLOR = '#c8d8ff'

const tmpMatrix = new Matrix4()
const tmpPos = new Vector3()
const tmpQuat = new Quaternion()
const tmpScale = new Vector3()
const tmpEuler = new Euler()

export function createElectrostaticPapers(opts: { coreY: number }): ElectrostaticPapers {
  const group = new Group()
  group.visible = false

  const geometry = new PlaneGeometry(0.28, 0.36)
  const material = new MeshStandardMaterial({
    color: PAPER_COLOR,
    emissive: FIELD_EDGE_COLOR,
    emissiveIntensity: 0.08,
    roughness: 0.92,
    metalness: 0,
    transparent: true,
    opacity: 0,
    depthWrite: false
  })
  const mesh = new InstancedMesh(geometry, material, PAPER_COUNT)
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.frustumCulled = false
  mesh.renderOrder = 2
  group.add(mesh)

  const origin = new Vector3(0, opts.coreY, 0)
  const papers: PaperInstance[] = []
  for (let i = 0; i < PAPER_COUNT; i += 1) {
    papers.push({
      orbitRadius: MathUtils.lerp(0.45, 1.85, Math.random() ** 0.72),
      orbitPhase: Math.random() * Math.PI * 2,
      orbitSpeed: MathUtils.lerp(0.8, 2.4, Math.random()),
      yOffset: MathUtils.lerp(-0.35, 0.35, Math.random()),
      flutterPhase: Math.random() * Math.PI * 2,
      scale: MathUtils.lerp(0.7, 1.15, Math.random()),
      spawnDelay: Math.random() * 0.35,
      pitch: MathUtils.lerp(-0.55, 0.55, Math.random()),
      roll: MathUtils.lerp(-0.4, 0.4, Math.random())
    })
  }

  let active = false

  const fire: ElectrostaticPapers['fire'] = (o) => {
    active = true
    group.visible = true
    origin.copy(o)
  }

  const reset: ElectrostaticPapers['reset'] = () => {
    active = false
    group.visible = false
    material.opacity = 0
  }

  const tick: ElectrostaticPapers['tick'] = (
    time,
    _dt,
    age,
    overload,
    bright,
    sceneDissolved,
    reducedMotion
  ) => {
    if (!active) return
    if (age < 0 || sceneDissolved) {
      reset()
      return
    }

    const spawned = overload > PAPERS_SPAWN_OVERLOAD
    if (!spawned) {
      group.visible = false
      material.opacity = 0
      return
    }

    const spawnFade = smoothBand(age, 0, 0.25)
    const lifeFade = 1 - smoothBand(age, PAPERS_FADE_START, PAPERS_FADE_END)
    const brightFade = 1 - MathUtils.clamp(bright * 1.2, 0, 1)
    const visibility = spawnFade * lifeFade * brightFade

    if (visibility <= 0.001) {
      reset()
      return
    }

    group.visible = true
    material.opacity = 0.88 * visibility
    material.emissiveIntensity = 0.06 + visibility * 0.12

    const motionScale = reducedMotion ? 0.45 : 1
    const drift = smoothBand(age, 2.8, PAPERS_FADE_END) * 0.22

    for (let i = 0; i < papers.length; i += 1) {
      const paper = papers[i]!
      const localAge = age - paper.spawnDelay
      if (localAge < 0) {
        tmpScale.setScalar(0)
        tmpMatrix.compose(origin, tmpQuat.identity(), tmpScale)
        mesh.setMatrixAt(i, tmpMatrix)
        continue
      }

      const theta =
        paper.orbitPhase + time * paper.orbitSpeed * motionScale + localAge * 0.35
      const radius = paper.orbitRadius * (1 + drift)
      const wobble = Math.sin(time * 2.4 + paper.flutterPhase) * 0.08 * motionScale

      tmpPos.set(
        Math.cos(theta) * radius,
        paper.yOffset + wobble,
        Math.sin(theta) * radius
      )
      tmpPos.add(origin)

      const yaw = theta + Math.PI / 2
      const flutter = Math.sin(time * 3.1 + paper.flutterPhase) * 0.35 * motionScale
      tmpEuler.set(paper.pitch + flutter * 0.2, yaw, paper.roll + flutter)
      tmpQuat.setFromEuler(tmpEuler)

      const instanceFade = MathUtils.clamp(localAge * 4, 0, 1)
      const scale = paper.scale * instanceFade * visibility
      tmpScale.set(scale, scale, scale)
      tmpMatrix.compose(tmpPos, tmpQuat, tmpScale)
      mesh.setMatrixAt(i, tmpMatrix)
    }

    mesh.instanceMatrix.needsUpdate = true
  }

  const dispose = () => {
    geometry.dispose()
    material.dispose()
  }

  return { group, fire, reset, tick, dispose }
}

function smoothBand(v: number, a: number, b: number) {
  return MathUtils.smoothstep(MathUtils.clamp((v - a) / (b - a), 0, 1), 0, 1)
}
