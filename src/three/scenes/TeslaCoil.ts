import {
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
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
  Vector3
} from 'three'
import type { PointerState } from '../interactions'
import type { ScrollState } from '../core/Loop'
import { createLightningPool, type LightningPool } from './lightning/LightningPool'
import { createDetonationVFX, type DetonationVFX } from './coil/Detonation'

// bolt cores stay warm-white; bloom + emissives carry the colored halo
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
  dispose: () => void
}

// vertical layout (grid floor sits at y = -0.85)
const FLOOR_Y = -0.85
const LEG_HEIGHT = 0.32
const BASE_PLATE_THICKNESS = 0.08
const BASE_PLATE_Y = FLOOR_Y + LEG_HEIGHT + BASE_PLATE_THICKNESS / 2 // -0.49
const COIL_HEIGHT = 1.85
const COIL_CORE_Y = BASE_PLATE_Y + BASE_PLATE_THICKNESS / 2 + COIL_HEIGHT / 2 // 0.405
const TOP_PLATE_THICKNESS = 0.04
const TOP_PLATE_Y = COIL_CORE_Y + COIL_HEIGHT / 2 + TOP_PLATE_THICKNESS / 2 // 1.355
const TORUS_Y = TOP_PLATE_Y + 0.18 // 1.535
const FINIAL_Y = TORUS_Y + 0.16 + 0.11 // 1.805
const TORUS_RIM_RADIUS = 0.85

const CAGE_RADIUS = 0.58
const CAGE_BAR_COUNT = 24
const CAGE_BAR_LENGTH = 1.95
const RING_Y_OFFSETS = [-0.85, -0.35, 0.15, 0.55] // relative to mid; mid = (basePlate top + topPlate bottom)/2

export function createTeslaCoil(): TeslaCoil {
  const group = new Group()

  // shared materials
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

  // ── torus assembly (top, drifts up off-frame in distral phase)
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

  // hot rim: 32 instanced points distributed around the torus rim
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

  // ── secondary coil split into 4 wedges so it can fracture (more graphic than a single piece)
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

  // ── cage (bars + rings) — the things that fracture in phase 5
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

  // ── base assembly (legs + base plate)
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

  // ── debris chunks (procedural detonation, no Rapier — see CODE.md §9b)
  // Each cage bar / ring / leg / base plate becomes one rigid-body-like chunk on breach.
  // Future upgrade per CODE.md §4: replace with Rapier rigid bodies + pre-fractured GLB.
  const debrisGroup = new Group()
  debrisGroup.visible = false
  group.add(debrisGroup)

  interface Chunk {
    mesh: Mesh
    vel: Vector3
    angVel: Vector3
    originPos: Vector3
    originRot: Euler
    alive: boolean
  }
  const chunks: Chunk[] = []

  const pushChunk = (mesh: Mesh) => {
    mesh.visible = false
    debrisGroup.add(mesh)
    chunks.push({
      mesh,
      vel: new Vector3(),
      angVel: new Vector3(),
      originPos: mesh.position.clone(),
      originRot: mesh.rotation.clone(),
      alive: true
    })
  }

  // bar chunks (24)
  for (let i = 0; i < CAGE_BAR_COUNT; i += 1) {
    const a = (i / CAGE_BAR_COUNT) * Math.PI * 2
    const mesh = new Mesh(barGeom, steelMat)
    mesh.position.set(Math.cos(a) * CAGE_RADIUS, cageMidY, Math.sin(a) * CAGE_RADIUS)
    pushChunk(mesh)
  }
  // ring chunks (4)
  for (const ring of rings) {
    const mesh = new Mesh(ringGeom, steelMat)
    mesh.position.copy(ring.position)
    mesh.rotation.copy(ring.rotation)
    pushChunk(mesh)
  }
  // base plate chunk
  {
    const mesh = new Mesh(basePlateGeom, baseMat)
    mesh.position.copy(basePlate.position)
    pushChunk(mesh)
  }
  // leg chunks (4)
  for (let i = 0; i < 4; i += 1) {
    const a = legAngles[i]!
    const mesh = new Mesh(legGeom, steelMat)
    mesh.position.set(Math.cos(a) * 0.62, FLOOR_Y + LEG_HEIGHT / 2, Math.sin(a) * 0.62)
    pushChunk(mesh)
  }
  // core wedge chunks (4) — secondary coil fractures into quarters
  const coreWedgeIndices: number[] = []
  for (let i = 0; i < 4; i += 1) {
    const mesh = new Mesh(wedgeGeom, coreMat)
    mesh.position.y = COIL_CORE_Y
    mesh.rotation.y = i * (Math.PI / 2)
    coreWedgeIndices.push(chunks.length)
    pushChunk(mesh)
  }
  // copper winding chunk (single piece launches straight up)
  const windingChunkIndex = chunks.length
  {
    const mesh = new Mesh(windingGeom, copperMat)
    pushChunk(mesh)
  }

  // ── lightning: radial outward bolts from the torus rim
  const lightning: LightningPool = createLightningPool({
    rim: { center: new Vector3(0, TORUS_Y, 0), radius: TORUS_RIM_RADIUS, y: TORUS_Y },
    reach: { min: 1.8, max: 3.2 }
  })
  group.add(lightning.group)

  // ── detonation VFX (sparks + embers + shockwave + flash + camera shake amount)
  const detonationVFX: DetonationVFX = createDetonationVFX()
  group.add(detonationVFX.group)

  // tick state — small state machine driven by scroll.explosion
  // hysteresis: rising edge above DETONATE_HI fires detonate(); falling edge below RESET_LO snaps back to intact.
  type CoilState = 'intact' | 'detonating'
  let state: CoilState = 'intact'
  const currentAccent = new Color()
  let detonationTime = 0
  let prevTime = -1
  const GRAVITY = 14
  const DETONATE_HI = 0.04
  const RESET_LO = 0.005
  const DEBRIS_TIMEOUT = 4.0
  const TORUS_LIFETIME = 1.8 // seconds the torus assembly flies before being hidden

  // torus is treated as a flying chunk during detonation — time-based, not scroll-based,
  // so it leaves frame on its own clock regardless of how slowly the user scrolls
  const torusVel = new Vector3()
  const torusAngVel = new Vector3()

  const detonate = (time: number) => {
    state = 'detonating'
    detonationTime = time
    debrisGroup.visible = true

    for (let i = 0; i < chunks.length; i += 1) {
      const c = chunks[i]!
      c.mesh.visible = true
      c.mesh.position.copy(c.originPos)
      c.mesh.rotation.copy(c.originRot)

      // core wedges: launched in their own facing direction (the wedge's center angle)
      // winding chunk: shoots straight up, hard spin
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
        // wedge angle: index in coreWedgeIndices * π/2 + π/4 (midpoint of the wedge)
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
        // bars / rings / base / legs — outward radial from origin position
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
      c.alive = true
    }

    // fire VFX at the coil center mid-height (where the energy gathers)
    detonationVFX.fire(new Vector3(0, COIL_CORE_Y, 0), time)

    // launch the torus assembly upward as a time-based chunk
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

  const resetDebris = () => {
    state = 'intact'
    debrisGroup.visible = false
    for (const c of chunks) {
      c.mesh.visible = false
      c.vel.set(0, 0, 0)
      c.angVel.set(0, 0, 0)
      c.mesh.position.copy(c.originPos)
      c.mesh.rotation.copy(c.originRot)
      c.alive = true
    }
    detonationVFX.reset()
    // snap torus back to its original at-rest position
    torusAssembly.position.set(0, 0, 0)
    torusAssembly.rotation.set(0, 0, 0)
    torusVel.set(0, 0, 0)
    torusAngVel.set(0, 0, 0)
  }

  const tick: TeslaCoil['tick'] = (time, scroll, pointer, reducedMotion) => {
    // dt for chunk simulation (clamped against tab-focus-induced jumps)
    const dt = prevTime < 0 ? 0 : Math.min(time - prevTime, 0.05)
    prevTime = time

    // coil is the entry point. lightning ramps from 0 (calm) to max by the time the title
    // reveal phase starts (~0.40), then HOLDS at max through the entire title dwell.
    const ramp = smoothstep01(scroll.progress, 0.04, 0.42)
    const intensity = clamp01(ramp)
    const intro = 1 - scroll.distral

    // state machine: rising edge across DETONATE_HI fires detonate;
    // falling edge below RESET_LO (back-scroll out of the explosion band) snaps back to intact.
    // this is hysteresis — different up vs down thresholds prevents flicker at the boundary.
    if (state === 'intact' && scroll.explosion > DETONATE_HI) {
      detonate(time)
    } else if (state === 'detonating' && scroll.explosion < RESET_LO) {
      resetDebris()
    }
    const exploded = state === 'detonating'

    currentAccent.copy(scroll.distral > 0.1 ? accentDistral : accentVermillion)

    // torus assembly: behavior splits by state.
    // - intact: subtle vibration + scroll-driven distral/cta lift (idle, then drifts off later)
    // - detonating: time-based ballistic trajectory (launches on its own clock so it leaves frame
    //   even when the user scrolls slowly through the explosion phase — no more lone hat)
    if (state === 'intact') {
      const wobble = intensity * 0.008
      if (!reducedMotion) {
        torusAssembly.position.x = Math.sin(time * 22) * wobble + pointer.current.x * 0.04
        torusAssembly.position.z = Math.cos(time * 19) * wobble * 0.6
      } else {
        torusAssembly.position.x = 0
        torusAssembly.position.z = 0
      }
      torusAssembly.position.y = scroll.distral * 1.4 + scroll.cta * 0.6
      torusAssembly.rotation.set(0, 0, 0)
      torusAssembly.visible = intro > 0.02
    } else {
      // detonating — integrate velocity + spin
      if (dt > 0) {
        torusVel.y -= GRAVITY * 0.6 * dt
        torusAssembly.position.addScaledVector(torusVel, dt)
        torusAssembly.rotation.x += torusAngVel.x * dt
        torusAssembly.rotation.y += torusAngVel.y * dt
        torusAssembly.rotation.z += torusAngVel.z * dt
      }
      const elapsed = time - detonationTime
      torusAssembly.visible = elapsed < TORUS_LIFETIME && intro > 0.02
    }

    // hot rim: faint idle pulse + intensity ramp, killed once the breach completes
    const idlePulse = 0.5 + 0.5 * Math.sin(time * 1.4)
    const rimAlive = (1 - smoothstep01(scroll.explosion, 0.3, 0.85)) * intro
    hotRimMat.opacity = (0.18 + idlePulse * 0.12 + intensity * 0.7) * rimAlive

    // steel emissive: very faint warm tint at peak; flashes briefly during detonation
    const detonationFlash = exploded ? Math.max(0, 1 - (time - detonationTime) * 4) : 0
    steelMat.emissive.copy(currentAccent).multiplyScalar(intensity * 0.06 + detonationFlash * 0.5)
    steelMat.emissiveIntensity = 1

    copperMat.emissive.copy(currentAccent).multiplyScalar(intensity * 0.04)
    copperMat.emissiveIntensity = 1

    baseMat.emissive.setRGB(
      intensity * 0.28 + detonationFlash * 0.7,
      intensity * 0.08 + detonationFlash * 0.2,
      intensity * 0.02
    )
    baseMat.emissiveIntensity = intensity * 0.3 + detonationFlash * 0.6

    // hide the intact cage / base / legs / core / winding once detonation has fired (chunks take over)
    cageGroup.visible = !exploded
    basePlate.visible = !exploded
    legs.visible = !exploded
    coreGroup.visible = !exploded
    winding.visible = !exploded

    // simulate chunks: outward velocity + gravity + angular spin
    if (exploded && dt > 0) {
      const elapsed = time - detonationTime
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
      if (elapsed > DEBRIS_TIMEOUT) {
        debrisGroup.visible = false
      }

      // Tick the VFX: sparks, embers, shockwave, flash, shake decay
      detonationVFX.tick(time, dt)

      // Camera trauma shake — apply directly to the group as a transient offset.
      // (Cleaner would be on the camera; group-shake is visually equivalent for our static camera.)
      const shake = detonationVFX.shakeAmount()
      if (shake > 0) {
        const k = shake * shake * 0.12
        group.position.x += (Math.random() - 0.5) * k
        group.position.y += (Math.random() - 0.5) * k
      } else {
        group.position.x = 0
        group.position.y = 0
      }
    } else {
      group.position.x = 0
      group.position.y = 0
    }

    // lightning: silenced on detonation; otherwise ramps with intensity
    lightning.setColor(scroll.distral > 0.1 ? boltCoreDistral : boltCoreIntro)
    const boltIntensity = intro > 0.05 && !exploded ? intensity : 0
    lightning.tick(time, boltIntensity)
  }

  const dispose = () => {
    lightning.dispose()
    detonationVFX.dispose()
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

  return { group, tick, dispose }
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
