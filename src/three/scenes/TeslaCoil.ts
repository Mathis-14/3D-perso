import {
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  type DepthTexture,
  Euler,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  type Vector2,
  Vector3,
  type WebGLRenderer
} from 'three'
import type { PointerState } from '../interactions'
import type { ScrollState } from '../core/Loop'
import { createLightningPool, type LightningPool } from './lightning/LightningPool'
import { createDetonationVFX, type DetonationVFX } from './coil/Detonation'
import { createSmokeColumn, type SmokeColumn } from './coil/Smoke'
import { createScreenFlash, type ScreenFlash } from './coil/ScreenFlash'
import { createHeatHaze, type HeatHaze } from './coil/HeatHaze'
import {
  initRapier,
  createPhysicsWorld,
  type PhysicsWorld,
  type PhysicsBody,
  type ColliderShape
} from '../physics/RapierWorld'

const boltCoreIntro = new Color('#fff5e8')
const boltCoreDistral = new Color('#fff0d8')
const accentVermillion = new Color('#ff5b3a')
const accentDistral = new Color('#ff6b1a')

export interface TeslaCoil {
  group: Group
  tick: (
    time: number,
    scroll: ScrollState,
    pointer: PointerState,
    reducedMotion: boolean
  ) => void
  renderOverlay: (renderer: WebGLRenderer) => void
  onDetonate: (cb: (time: number) => void) => void
  shakeAmount: () => number
  setDepth: (depthTexture: DepthTexture | null, viewport: Vector2, near: number, far: number) => void
  dispose: () => void
}

const FLOOR_Y = -0.85
const LEG_HEIGHT = 0.32
const BASE_PLATE_THICKNESS = 0.08
const BASE_PLATE_Y = FLOOR_Y + LEG_HEIGHT + BASE_PLATE_THICKNESS / 2
const COIL_HEIGHT = 1.85
const COIL_CORE_Y = BASE_PLATE_Y + BASE_PLATE_THICKNESS / 2 + COIL_HEIGHT / 2
const TOP_PLATE_THICKNESS = 0.04
const TOP_PLATE_Y = COIL_CORE_Y + COIL_HEIGHT / 2 + TOP_PLATE_THICKNESS / 2
const TORUS_Y = TOP_PLATE_Y + 0.18
const FINIAL_Y = TORUS_Y + 0.16 + 0.11
const TORUS_RIM_RADIUS = 0.85

const CAGE_RADIUS = 0.58
const CAGE_BAR_COUNT = 24
const CAGE_BAR_LENGTH = 1.95
const RING_Y_OFFSETS = [-0.85, -0.35, 0.15, 0.55]

// FX tier — gated on viewport width. Mobile downgrades skip the heaviest effects.
function detectFxTier(): 'full' | 'lite' {
  if (typeof window === 'undefined') return 'full'
  return window.innerWidth < 800 ? 'lite' : 'full'
}

export function createTeslaCoil(): TeslaCoil {
  const group = new Group()
  const fxTier = detectFxTier()

  const steelMat = new MeshPhysicalMaterial({
    color: new Color('#6e7480'),
    metalness: 0.85,
    roughness: 0.45,
    clearcoat: 0.3,
    clearcoatRoughness: 0.55,
    emissive: new Color('#000000'),
    emissiveIntensity: 0
  })
  const finialMat = new MeshPhysicalMaterial({
    color: new Color('#3a3d44'),
    metalness: 0.85,
    roughness: 0.5,
    clearcoat: 0.3
  })
  const coreMat = new MeshPhysicalMaterial({
    color: new Color('#1c1410'),
    metalness: 0.0,
    roughness: 0.85
  })
  const copperMat = new MeshPhysicalMaterial({
    color: new Color('#b46a3a'),
    metalness: 0.95,
    roughness: 0.32,
    clearcoat: 0.4,
    emissive: new Color('#000000'),
    emissiveIntensity: 0
  })
  const baseMat = new MeshPhysicalMaterial({
    color: new Color('#1a1d23'),
    metalness: 0.9,
    roughness: 0.35,
    clearcoat: 0.6,
    clearcoatRoughness: 0.3,
    emissive: new Color('#000000'),
    emissiveIntensity: 0
  })
  const hotRimMat = new MeshBasicMaterial({
    color: new Color('#fff5e8'),
    transparent: true,
    opacity: 0.4,
    depthWrite: false
  })

  const torusAssembly = new Group()

  const topPlateGeom = new CylinderGeometry(0.34, 0.34, TOP_PLATE_THICKNESS, 48)
  const topPlate = new Mesh(topPlateGeom, steelMat)
  topPlate.position.y = TOP_PLATE_Y
  torusAssembly.add(topPlate)

  const torusGeom = new TorusGeometry(TORUS_RIM_RADIUS, 0.16, 24, 96)
  const torus = new Mesh(torusGeom, steelMat)
  torus.rotation.x = Math.PI / 2
  torus.position.y = TORUS_Y
  torusAssembly.add(torus)

  const finialGeom = new CylinderGeometry(0.045, 0.045, 0.22, 16)
  const finial = new Mesh(finialGeom, finialMat)
  finial.position.y = FINIAL_Y
  torusAssembly.add(finial)

  const rimPointGeom = new SphereGeometry(0.018, 12, 8)
  const HOT_RIM_COUNT = 32
  const hotRim = new InstancedMesh(rimPointGeom, hotRimMat, HOT_RIM_COUNT)
  const m = new Matrix4()
  const q = new Quaternion()
  const s = new Vector3(1, 1, 1)
  for (let i = 0; i < HOT_RIM_COUNT; i += 1) {
    const a = (i / HOT_RIM_COUNT) * Math.PI * 2
    m.compose(
      new Vector3(Math.cos(a) * TORUS_RIM_RADIUS, TORUS_Y, Math.sin(a) * TORUS_RIM_RADIUS),
      q,
      s
    )
    hotRim.setMatrixAt(i, m)
  }
  hotRim.instanceMatrix.needsUpdate = true
  torusAssembly.add(hotRim)

  group.add(torusAssembly)

  const coreGroup = new Group()
  const wedgeGeom = new CylinderGeometry(0.42, 0.42, COIL_HEIGHT, 16, 1, false, 0, Math.PI / 2)
  const coreWedges: Mesh[] = []
  for (let i = 0; i < 4; i += 1) {
    const wedge = new Mesh(wedgeGeom, coreMat)
    wedge.position.y = COIL_CORE_Y
    wedge.rotation.y = i * (Math.PI / 2)
    coreGroup.add(wedge)
    coreWedges.push(wedge)
  }
  group.add(coreGroup)

  const windingGeom = buildHelicalWinding({
    centerY: COIL_CORE_Y,
    height: COIL_HEIGHT - 0.06,
    radius: 0.435,
    turns: 120,
    samplesPerTurn: 8,
    tubeRadius: 0.012,
    radialSegments: 6
  })
  const winding = new Mesh(windingGeom, copperMat)
  group.add(winding)

  const cageGroup = new Group()

  const barGeom = new CylinderGeometry(0.018, 0.018, CAGE_BAR_LENGTH, 8)
  const bars = new InstancedMesh(barGeom, steelMat, CAGE_BAR_COUNT)
  const cageMidY = (BASE_PLATE_Y + BASE_PLATE_THICKNESS / 2 + TOP_PLATE_Y - TOP_PLATE_THICKNESS / 2) / 2
  for (let i = 0; i < CAGE_BAR_COUNT; i += 1) {
    const a = (i / CAGE_BAR_COUNT) * Math.PI * 2
    m.compose(
      new Vector3(Math.cos(a) * CAGE_RADIUS, cageMidY, Math.sin(a) * CAGE_RADIUS),
      q,
      s
    )
    bars.setMatrixAt(i, m)
  }
  bars.instanceMatrix.needsUpdate = true
  cageGroup.add(bars)

  const rings: Mesh[] = []
  const ringGeom = new TorusGeometry(CAGE_RADIUS, 0.014, 8, 96)
  for (const offset of RING_Y_OFFSETS) {
    const ring = new Mesh(ringGeom, steelMat)
    ring.rotation.x = Math.PI / 2
    ring.position.y = cageMidY + offset
    cageGroup.add(ring)
    rings.push(ring)
  }

  group.add(cageGroup)

  const basePlateGeom = new CylinderGeometry(0.78, 0.78, BASE_PLATE_THICKNESS, 64)
  const basePlate = new Mesh(basePlateGeom, baseMat)
  basePlate.position.y = BASE_PLATE_Y
  group.add(basePlate)

  const legGeom = new CylinderGeometry(0.045, 0.045, LEG_HEIGHT, 12)
  const legs = new InstancedMesh(legGeom, steelMat, 4)
  const legAngles = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4]
  for (let i = 0; i < 4; i += 1) {
    const a = legAngles[i]!
    m.compose(
      new Vector3(Math.cos(a) * 0.62, FLOOR_Y + LEG_HEIGHT / 2, Math.sin(a) * 0.62),
      q,
      s
    )
    legs.setMatrixAt(i, m)
  }
  legs.instanceMatrix.needsUpdate = true
  group.add(legs)

  const debrisGroup = new Group()
  debrisGroup.visible = false
  group.add(debrisGroup)

  // chunk shape descriptor passed to Rapier when physics is ready
  type ChunkKind = 'bar' | 'ring' | 'base' | 'leg' | 'wedge' | 'winding'

  interface Chunk {
    mesh: Mesh
    kind: ChunkKind
    vel: Vector3
    angVel: Vector3
    originPos: Vector3
    originRot: Euler
    alive: boolean
    body: PhysicsBody | null
    shape: ColliderShape
    capsuleAxis: 'x' | 'y' | 'z'
  }
  const chunks: Chunk[] = []

  const pushChunk = (
    mesh: Mesh,
    kind: ChunkKind,
    shape: ColliderShape,
    capsuleAxis: 'x' | 'y' | 'z' = 'y'
  ) => {
    mesh.visible = false
    debrisGroup.add(mesh)
    chunks.push({
      mesh,
      kind,
      vel: new Vector3(),
      angVel: new Vector3(),
      originPos: mesh.position.clone(),
      originRot: mesh.rotation.clone(),
      alive: true,
      body: null,
      shape,
      capsuleAxis
    })
  }

  // bars (24) — capsule along Y (matches CylinderGeometry default axis)
  for (let i = 0; i < CAGE_BAR_COUNT; i += 1) {
    const a = (i / CAGE_BAR_COUNT) * Math.PI * 2
    const mesh = new Mesh(barGeom, steelMat)
    mesh.position.set(Math.cos(a) * CAGE_RADIUS, cageMidY, Math.sin(a) * CAGE_RADIUS)
    pushChunk(mesh, 'bar', { kind: 'capsule', halfHeight: CAGE_BAR_LENGTH / 2 - 0.018, radius: 0.018 })
  }
  // rings (4) — cuboid approximation (Rapier lacks torus)
  for (const ring of rings) {
    const mesh = new Mesh(ringGeom, steelMat)
    mesh.position.copy(ring.position)
    mesh.rotation.copy(ring.rotation)
    pushChunk(mesh, 'ring', { kind: 'cuboid', hx: CAGE_RADIUS + 0.014, hy: 0.014, hz: CAGE_RADIUS + 0.014 })
  }
  // base plate (1) — cylinder
  {
    const mesh = new Mesh(basePlateGeom, baseMat)
    mesh.position.copy(basePlate.position)
    pushChunk(mesh, 'base', { kind: 'cylinder', radius: 0.78, halfHeight: BASE_PLATE_THICKNESS / 2 })
  }
  // legs (4)
  for (let i = 0; i < 4; i += 1) {
    const a = legAngles[i]!
    const mesh = new Mesh(legGeom, steelMat)
    mesh.position.set(Math.cos(a) * 0.62, FLOOR_Y + LEG_HEIGHT / 2, Math.sin(a) * 0.62)
    pushChunk(mesh, 'leg', { kind: 'capsule', halfHeight: LEG_HEIGHT / 2 - 0.045, radius: 0.045 })
  }
  // core wedges (4)
  const coreWedgeIndices: number[] = []
  for (let i = 0; i < 4; i += 1) {
    const mesh = new Mesh(wedgeGeom, coreMat)
    mesh.position.y = COIL_CORE_Y
    mesh.rotation.y = i * (Math.PI / 2)
    coreWedgeIndices.push(chunks.length)
    pushChunk(mesh, 'wedge', { kind: 'cuboid', hx: 0.21, hy: COIL_HEIGHT / 2, hz: 0.21 })
  }
  // winding (1)
  const windingChunkIndex = chunks.length
  {
    const mesh = new Mesh(windingGeom, copperMat)
    pushChunk(mesh, 'winding', { kind: 'capsule', halfHeight: COIL_HEIGHT / 2 - 0.05, radius: 0.05 })
  }

  const lightning: LightningPool = createLightningPool({
    rim: { center: new Vector3(0, TORUS_Y, 0), radius: TORUS_RIM_RADIUS, y: TORUS_Y },
    reach: { min: 1.8, max: 3.2 }
  })
  group.add(lightning.group)

  // ── VFX systems
  const detonationVFX: DetonationVFX = createDetonationVFX()
  group.add(detonationVFX.group)

  const smoke: SmokeColumn = createSmokeColumn({ count: fxTier === 'full' ? 60 : 24 })
  group.add(smoke.group)

  const screenFlash: ScreenFlash = createScreenFlash()
  const heatHaze: HeatHaze | null = fxTier === 'full' ? createHeatHaze() : null
  if (heatHaze) group.add(heatHaze.group)

  // ── Rapier physics (async init, fall back to manual integrator if not ready yet)
  let physicsWorld: PhysicsWorld | null = null
  let physicsReady = false
  let physicsTorus: PhysicsBody | null = null
  const torusOriginPos = new Vector3(0, 0, 0)
  const torusOriginRot = new Euler(0, 0, 0)
  const _syncPos = new Vector3()
  const _syncQuat = new Quaternion()

  ;(async () => {
    try {
      const rapier = await initRapier()
      physicsWorld = createPhysicsWorld(rapier)
      physicsWorld.addGround(FLOOR_Y)
      for (const c of chunks) {
        c.body = physicsWorld.addBody({
          shape: c.shape,
          position: c.originPos,
          rotation: c.originRot,
          restitution: 0.3,
          friction: 0.6,
          capsuleAxis: c.capsuleAxis
        })
      }
      // torus assembly body — cuboid approximation
      physicsTorus = physicsWorld.addBody({
        shape: { kind: 'cuboid', hx: TORUS_RIM_RADIUS, hy: 0.2, hz: TORUS_RIM_RADIUS },
        position: torusOriginPos,
        rotation: torusOriginRot,
        restitution: 0.2,
        friction: 0.5
      })
      physicsReady = true
    } catch (e) {
      // Rapier failed to init (wasm fetch error). Stay on manual integrator.
      // eslint-disable-next-line no-console
      console.warn('[Tesla] Rapier init failed, using manual integrator', e)
    }
  })()

  // detonate / reset callbacks
  type DetCb = (time: number) => void
  const detonateListeners: DetCb[] = []

  // tick state
  type CoilState = 'intact' | 'detonating'
  let state: CoilState = 'intact'
  const currentAccent = new Color()
  let detonationTime = 0
  let prevTime = -1
  const GRAVITY = 14
  const RESET_LO = 0.005
  const DEBRIS_TIMEOUT = 5.5
  const TORUS_LIFETIME = 2.6
  const BRIGHT_VISUAL_CUTOFF = 0.58
  const REVERSE_RESTORE_BRIGHT = 0.05
  const FLASH_END = 2.1

  // fallback torus velocity (used when Rapier is not yet ready)
  const torusVel = new Vector3()
  const torusAngVel = new Vector3()
  let explosionVisualCut = false
  let preDetonationShake = 0

  const setChunkImpulse = (i: number, c: Chunk) => {
    const isWedge = coreWedgeIndices.includes(i)
    const isWinding = i === windingChunkIndex

    if (isWinding) {
      c.vel.set(
        (Math.random() - 0.5) * 2,
        14 + Math.random() * 4,
        (Math.random() - 0.5) * 2
      )
      c.angVel.set(
        (Math.random() - 0.5) * 18,
        (Math.random() - 0.5) * 18,
        (Math.random() - 0.5) * 18
      )
    } else if (isWedge) {
      const wedgeIdx = coreWedgeIndices.indexOf(i)
      const angle = wedgeIdx * (Math.PI / 2) + Math.PI / 4
      const speed = 9 + Math.random() * 3
      c.vel.set(
        Math.cos(angle) * speed + (Math.random() - 0.5) * 2,
        5 + Math.random() * 3,
        Math.sin(angle) * speed + (Math.random() - 0.5) * 2
      )
      c.angVel.set(
        (Math.random() - 0.5) * 16,
        (Math.random() - 0.5) * 16,
        (Math.random() - 0.5) * 16
      )
    } else {
      const dx = c.originPos.x
      const dz = c.originPos.z
      const planar = Math.hypot(dx, dz) || 0.001
      const outX = dx / planar
      const outZ = dz / planar
      const speed = 11 + Math.random() * 6
      c.vel.set(
        outX * speed + (Math.random() - 0.5) * 2.4,
        4.5 + Math.random() * 4,
        outZ * speed + (Math.random() - 0.5) * 2.4
      )
      c.angVel.set(
        (Math.random() - 0.5) * 18,
        (Math.random() - 0.5) * 18,
        (Math.random() - 0.5) * 18
      )
    }
  }

  const detonate = (time: number) => {
    state = 'detonating'
    detonationTime = time
    explosionVisualCut = false
    debrisGroup.visible = true

    for (let i = 0; i < chunks.length; i += 1) {
      const c = chunks[i]!
      c.mesh.visible = true
      c.alive = true
      setChunkImpulse(i, c)

      if (physicsReady && c.body) {
        c.body.resetTo(c.originPos, c.originRot)
        c.body.wake()
        c.body.setLinvel(c.vel.x, c.vel.y, c.vel.z)
        c.body.setAngvel(c.angVel.x, c.angVel.y, c.angVel.z)
      } else {
        c.mesh.position.copy(c.originPos)
        c.mesh.rotation.copy(c.originRot)
      }
    }

    // fire VFX at coil center
    const origin = new Vector3(0, COIL_CORE_Y, 0)
    detonationVFX.fire(origin, time)
    smoke.fire(origin, time)
    screenFlash.fire(time)
    if (heatHaze) heatHaze.fire(origin, time)

    // torus launch
    if (physicsReady && physicsTorus) {
      physicsTorus.resetTo(torusOriginPos, torusOriginRot)
      physicsTorus.wake()
      physicsTorus.setLinvel(
        (Math.random() - 0.5) * 1.6,
        14 + Math.random() * 4,
        (Math.random() - 0.5) * 1.6
      )
      physicsTorus.setAngvel(
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 5
      )
    } else {
      torusAssembly.position.set(0, 0, 0)
      torusAssembly.rotation.set(0, 0, 0)
      torusVel.set(
        (Math.random() - 0.5) * 1.6,
        14 + Math.random() * 4,
        (Math.random() - 0.5) * 1.6
      )
      torusAngVel.set(
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 5
      )
    }

    for (const cb of detonateListeners) cb(time)
  }

  const cutExplosionVisuals = () => {
    if (explosionVisualCut) return
    explosionVisualCut = true

    debrisGroup.visible = false
    for (const c of chunks) {
      c.alive = false
      c.mesh.visible = false
      c.vel.set(0, 0, 0)
      c.angVel.set(0, 0, 0)
      c.body?.sleep()
    }

    detonationVFX.reset()
    smoke.reset()
    heatHaze?.reset()
    torusAssembly.visible = false
    torusVel.set(0, 0, 0)
    torusAngVel.set(0, 0, 0)
    physicsTorus?.sleep()
  }

  const resetDebris = () => {
    state = 'intact'
    explosionVisualCut = false
    debrisGroup.visible = false
    for (const c of chunks) {
      c.mesh.visible = false
      c.vel.set(0, 0, 0)
      c.angVel.set(0, 0, 0)
      c.mesh.position.copy(c.originPos)
      c.mesh.rotation.copy(c.originRot)
      c.alive = true
      if (c.body) c.body.resetTo(c.originPos, c.originRot)
    }
    if (physicsTorus) physicsTorus.resetTo(torusOriginPos, torusOriginRot)
    detonationVFX.reset()
    smoke.reset()
    screenFlash.reset()
    heatHaze?.reset()
    torusAssembly.position.set(0, 0, 0)
    torusAssembly.rotation.set(0, 0, 0)
    cageGroup.position.set(0, 0, 0)
    coreGroup.position.set(0, 0, 0)
    winding.position.set(0, 0, 0)
    torusVel.set(0, 0, 0)
    torusAngVel.set(0, 0, 0)
  }

  const tick: TeslaCoil['tick'] = (time, scroll, pointer, reducedMotion) => {
    const dt = prevTime < 0 ? 0 : Math.min(time - prevTime, 0.05)
    prevTime = time

    const ramp = smoothstep01(scroll.progress, 0.04, 0.42)
    const intensity = clamp01(ramp)
    const intro = 1 - scroll.bright

    const mCharge = clamp01(scroll.manualCharge)

    if (state === 'intact' && scroll.detonateNow) {
      detonate(time)
    } else if (state === 'detonating' && scroll.manualCharge < RESET_LO && scroll.bright <= 0) {
      resetDebris()
    }
    const exploded = state === 'detonating'
    if (
      exploded &&
      (scroll.bright > BRIGHT_VISUAL_CUTOFF || time - detonationTime >= FLASH_END)
    ) {
      cutExplosionVisuals()
    }

    currentAccent.copy(scroll.bright > 0.1 ? accentDistral : accentVermillion)
    const reverseRestoring = exploded && explosionVisualCut && scroll.bright < REVERSE_RESTORE_BRIGHT
    const scrollExplosionEase = smoothstep01(scroll.explosion, 0.06, 0.92)
    const preBurstTension =
      state === 'intact'
        ? clamp01(Math.max(scrollExplosionEase * 0.2 + mCharge * mCharge * 0.8, mCharge * 0.9))
        : 0
    const preBurstShake = reducedMotion ? 0 : preBurstTension * preBurstTension
    preDetonationShake = preBurstShake * (1 - scroll.bright) * 0.85

    if (state === 'intact' || reverseRestoring) {
      const wobble = intensity * 0.008 + preBurstShake * 0.075 + mCharge * 0.014
      const jitterX =
        Math.sin(time * 52) * preBurstShake * 0.028 +
        Math.sin(time * 91 + 1.7) * preBurstShake * 0.014
      const jitterZ =
        Math.cos(time * 47) * preBurstShake * 0.022 +
        Math.sin(time * 83 + 0.9) * preBurstShake * 0.012
      if (!reducedMotion) {
        torusAssembly.position.x = Math.sin(time * 22) * wobble + pointer.current.x * 0.04
        torusAssembly.position.z = Math.cos(time * 19) * wobble * 0.6
        cageGroup.position.set(-jitterX * 0.7, 0, -jitterZ * 0.7)
        coreGroup.position.set(jitterX, 0, jitterZ)
        winding.position.set(jitterX * 1.2, 0, jitterZ * 1.2)
      } else {
        torusAssembly.position.x = 0
        torusAssembly.position.z = 0
        cageGroup.position.set(0, 0, 0)
        coreGroup.position.set(0, 0, 0)
        winding.position.set(0, 0, 0)
      }
      torusAssembly.position.y = scroll.bright * 1.4 + scroll.cta * 0.6
      torusAssembly.rotation.set(0, 0, 0)
      torusAssembly.visible = intro > 0.02
    } else {
      cageGroup.position.set(0, 0, 0)
      coreGroup.position.set(0, 0, 0)
      winding.position.set(0, 0, 0)
      const elapsed = time - detonationTime
      if (physicsReady && physicsTorus) {
        physicsTorus.syncMesh(_syncPos, _syncQuat)
        torusAssembly.position.copy(_syncPos)
        torusAssembly.quaternion.copy(_syncQuat)
      } else if (dt > 0) {
        torusVel.y -= GRAVITY * 0.6 * dt
        torusAssembly.position.addScaledVector(torusVel, dt)
        torusAssembly.rotation.x += torusAngVel.x * dt
        torusAssembly.rotation.y += torusAngVel.y * dt
        torusAssembly.rotation.z += torusAngVel.z * dt
      }
      torusAssembly.visible = !explosionVisualCut && elapsed < TORUS_LIFETIME && intro > 0.02
    }

    const idlePulse = 0.5 + 0.5 * Math.sin(time * 1.4)
    const rimAlive = (1 - smoothstep01(scroll.explosion, 0.3, 0.85)) * intro
    hotRimMat.opacity = (0.18 + idlePulse * 0.12 + intensity * 0.7 + mCharge * 0.52) * rimAlive

    const detonationFlash =
      exploded && !explosionVisualCut ? Math.max(0, 1 - (time - detonationTime) * 1.2) : 0
    steelMat.emissive
      .copy(currentAccent)
      .multiplyScalar(intensity * 0.06 + detonationFlash * 0.5 + mCharge * 0.14)
    steelMat.emissiveIntensity = 1

    copperMat.emissive.copy(currentAccent).multiplyScalar(intensity * 0.04 + mCharge * 0.09)
    copperMat.emissiveIntensity = 1

    baseMat.emissive.setRGB(
      intensity * 0.28 + detonationFlash * 0.7 + mCharge * 0.35,
      intensity * 0.08 + detonationFlash * 0.2 + mCharge * 0.1,
      intensity * 0.02 + mCharge * 0.04
    )
    baseMat.emissiveIntensity = intensity * 0.3 + detonationFlash * 0.6 + mCharge * 0.45

    const intactVisible = !exploded || reverseRestoring
    cageGroup.visible = intactVisible
    basePlate.visible = intactVisible
    legs.visible = intactVisible
    coreGroup.visible = intactVisible
    winding.visible = intactVisible

    if (exploded && dt > 0) {
      const elapsed = time - detonationTime
      // step physics if available
      if (!explosionVisualCut && physicsReady && physicsWorld) {
        physicsWorld.step(dt)
        for (const c of chunks) {
          if (!c.alive || !c.body) continue
          c.body.syncMesh(_syncPos, _syncQuat)
          c.mesh.position.copy(_syncPos)
          c.mesh.quaternion.copy(_syncQuat)
          if (c.mesh.position.y < FLOOR_Y - 4) {
            c.alive = false
            c.mesh.visible = false
            c.body.sleep()
          }
        }
      } else if (!explosionVisualCut) {
        for (const c of chunks) {
          if (!c.alive) continue
          c.vel.y -= GRAVITY * dt
          c.mesh.position.addScaledVector(c.vel, dt)
          c.mesh.rotation.x += c.angVel.x * dt
          c.mesh.rotation.y += c.angVel.y * dt
          c.mesh.rotation.z += c.angVel.z * dt
          if (c.mesh.position.y < FLOOR_Y - 2.4) {
            c.alive = false
            c.mesh.visible = false
          }
        }
      }

      if (!explosionVisualCut && elapsed > DEBRIS_TIMEOUT) {
        debrisGroup.visible = false
      }

      if (!explosionVisualCut) {
        detonationVFX.tick(time, dt)
        smoke.tick(time, dt)
        heatHaze?.tick(time, dt)
      }
      screenFlash.tick(time, dt)
    } else if (state === 'intact') {
      // keep smoke + flash ticking if they were lingering through reset
      smoke.tick(time, dt)
      screenFlash.tick(time, dt)
    }

    // shake is now applied to the camera (Loop reads shakeAmount() and feeds it to applyCameraShake)
    // group offset shake removed — keep group at origin
    group.position.set(0, 0, 0)

    lightning.setColor(scroll.bright > 0.1 ? boltCoreDistral : boltCoreIntro)
    const boltDrive = clamp01(0.12 + mCharge * 0.88 + scroll.explosion * 0.1)
    const boltIntensity =
      intro > 0.05 && (!exploded || reverseRestoring) ? intensity * boltDrive : 0
    lightning.tick(time, boltIntensity)
  }

  const renderOverlay: TeslaCoil['renderOverlay'] = (renderer) => {
    screenFlash.render(renderer)
  }

  const onDetonate: TeslaCoil['onDetonate'] = (cb) => {
    detonateListeners.push(cb)
  }

  const shakeAmount: TeslaCoil['shakeAmount'] = () =>
    Math.max(detonationVFX.shakeAmount(), preDetonationShake)

  const setDepth: TeslaCoil['setDepth'] = (depthTexture, viewport, near, far) => {
    detonationVFX.setDepth(depthTexture, viewport, near, far)
  }

  const dispose = () => {
    lightning.dispose()
    detonationVFX.dispose()
    smoke.dispose()
    screenFlash.dispose()
    heatHaze?.dispose()
    physicsWorld?.dispose()
    topPlateGeom.dispose()
    torusGeom.dispose()
    finialGeom.dispose()
    rimPointGeom.dispose()
    wedgeGeom.dispose()
    windingGeom.dispose()
    barGeom.dispose()
    ringGeom.dispose()
    basePlateGeom.dispose()
    legGeom.dispose()
    steelMat.dispose()
    finialMat.dispose()
    coreMat.dispose()
    copperMat.dispose()
    baseMat.dispose()
    hotRimMat.dispose()
  }

  return { group, tick, renderOverlay, onDetonate, shakeAmount, setDepth, dispose }
}

function buildHelicalWinding(opts: {
  centerY: number
  height: number
  radius: number
  turns: number
  samplesPerTurn: number
  tubeRadius: number
  radialSegments: number
}) {
  const { centerY, height, radius, turns, samplesPerTurn, tubeRadius, radialSegments } = opts
  const samples = turns * samplesPerTurn
  const points: Vector3[] = []
  const halfH = height / 2
  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples
    const a = t * turns * Math.PI * 2
    points.push(new Vector3(Math.cos(a) * radius, centerY - halfH + t * height, Math.sin(a) * radius))
  }
  const curve = new CatmullRomCurve3(points, false, 'catmullrom', 0.0)
  return new TubeGeometry(curve, samples, tubeRadius, radialSegments, false)
}

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v
}

function smoothstep01(v: number, a: number, b: number) {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
