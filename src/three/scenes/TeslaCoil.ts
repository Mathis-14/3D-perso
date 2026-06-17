import {
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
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
  Vector3,
  type WebGLRenderer
} from 'three'
import type { PointerState } from '../interactions'
import type { ScrollState } from '../core/Loop'
import { WHITE_SCREEN_FLASH_AT } from '../core/detonationTiming'
import { createLightningPool, type LightningPool } from './lightning/LightningPool'
import {
  buildChargeBoltProfile,
  createLegacyCageAnchors,
  type PickContext
} from './lightning/boltTargeting'
import { createScreenFlash, type ScreenFlash } from './coil/ScreenFlash'
import { createOverloadLightning, type OverloadLightning } from './coil/OverloadLightning'
import { createExplosionVfx, type ExplosionVfx } from './coil/ExplosionVfx'
import { ACCENT_ARC, ACCENT_SURGE, BOLT_CORE, BOLT_EDGE, HOT_RIM, heatColor } from '../palette'

const tmpBoltColor = new Color()
const tmpHeat = new Color()
const tmpCopperHeat = new Color()

export interface TeslaCoil {
  group: Group
  tick: (
    time: number,
    scroll: ScrollState,
    pointer: PointerState,
    reducedMotion: boolean
  ) => void
  renderOverlay: (renderer: WebGLRenderer) => void
  killIntroForFlashHandoff: () => void
  onDetonate: (cb: (time: number) => void) => void
  shakeAmount: () => number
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
const COIL_DISSOLVE_AFTER_FLASH = 0.34
const COIL_RUPTURE_START = 0.75
const COIL_RUPTURE_END = 1.65
const COIL_DESTRUCTION_END = 2.75

// FX tier — gated on viewport width. Mobile downgrades skip the heaviest effects.
function detectFxTier(): 'full' | 'lite' {
  if (typeof window === 'undefined') return 'full'
  return window.innerWidth < 800 ? 'lite' : 'full'
}

// TEMP DEBUG: ?novfx=storm,sec,shards,debris,sparks,sphere,ambient,flash
// disables individual detonation subsystems to isolate rendering artifacts.
function disabledVfx(): Set<string> {
  if (typeof window === 'undefined') return new Set()
  const v = new URLSearchParams(window.location.search).get('novfx')
  const set = new Set(v ? v.split(',') : [])
  if (set.size > 0) console.info('[hero] novfx active:', [...set].join(','))
  return set
}

const ZERO_JITTER = new Vector3(0, 0, 0)

export function createTeslaCoil(): TeslaCoil {
  const group = new Group()
  const fxTier = detectFxTier()

  // Real-metal spec, tuned for IBL + ACES filmic (not the old NoToneMapping look).
  // Bare metal gets clearcoat 0 — coated metal reads like plastic under IBL.
  const steelMat = new MeshPhysicalMaterial({
    color: new Color('#8a8f98'),
    metalness: 1.0,
    roughness: 0.45,
    clearcoat: 0,
    transparent: true,
    opacity: 1,
    emissive: new Color('#000000'),
    emissiveIntensity: 0
  })
  const finialMat = new MeshPhysicalMaterial({
    color: new Color('#aeb4bd'),
    metalness: 1.0,
    roughness: 0.22,
    clearcoat: 0,
    transparent: true,
    opacity: 1
  })
  // phenolic/bakelite winding former
  const coreMat = new MeshPhysicalMaterial({
    color: new Color('#241a12'),
    metalness: 0.0,
    roughness: 0.6,
    clearcoat: 0.4,
    clearcoatRoughness: 0.35,
    transparent: true,
    opacity: 1
  })
  // magnet wire: copper under a thin lacquer coat
  const copperMat = new MeshPhysicalMaterial({
    color: new Color('#d99a6c'),
    metalness: 1.0,
    roughness: 0.28,
    clearcoat: 0.25,
    clearcoatRoughness: 0.2,
    transparent: true,
    opacity: 1,
    emissive: new Color('#000000'),
    emissiveIntensity: 0
  })
  // dark bakelite base, glossy but non-metallic
  const baseMat = new MeshPhysicalMaterial({
    color: new Color('#15171c'),
    metalness: 0.1,
    roughness: 0.4,
    clearcoat: 0.8,
    clearcoatRoughness: 0.25,
    transparent: true,
    opacity: 1,
    emissive: new Color('#000000'),
    emissiveIntensity: 0
  })
  const hotRimMat = new MeshBasicMaterial({
    color: HOT_RIM.clone(),
    transparent: true,
    opacity: 0.4,
    depthWrite: false
  })
  // brass toroid: warmer read than structural steel; warmth stays in albedo, not bolt tint
  const torusSteelMat = steelMat.clone()
  torusSteelMat.color.set('#b8874a')
  torusSteelMat.roughness = 0.38
  torusSteelMat.anisotropy = 0.6
  const cageSteelMat = steelMat.clone()
  const ringSteelMat = steelMat.clone()
  const legSteelMat = steelMat.clone()

  const torusAssembly = new Group()

  const topPlateGeom = new CylinderGeometry(0.34, 0.34, TOP_PLATE_THICKNESS, 48)
  const topPlate = new Mesh(topPlateGeom, steelMat)
  topPlate.position.y = TOP_PLATE_Y
  torusAssembly.add(topPlate)

  const torusGeom = new TorusGeometry(TORUS_RIM_RADIUS, 0.16, 24, 96)
  const torus = new Mesh(torusGeom, torusSteelMat)
  torus.rotation.x = Math.PI / 2
  torus.position.y = TORUS_Y
  torusAssembly.add(torus)

  const finialGeom = new CylinderGeometry(0.045, 0.045, 0.22, 16)
  const finial = new Mesh(finialGeom, finialMat)
  finial.position.y = FINIAL_Y
  finial.visible = false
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
  for (let i = 0; i < 4; i += 1) {
    const wedge = new Mesh(wedgeGeom, coreMat)
    wedge.position.y = COIL_CORE_Y
    wedge.rotation.y = i * (Math.PI / 2)
    coreGroup.add(wedge)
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
  const bars = new InstancedMesh(barGeom, cageSteelMat, CAGE_BAR_COUNT)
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
    const ring = new Mesh(ringGeom, ringSteelMat)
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
  const legs = new InstancedMesh(legGeom, legSteelMat, 4)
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

  const vfxOff = disabledVfx()

  const boltAnchors = createLegacyCageAnchors({
    rim: { center: new Vector3(0, TORUS_Y, 0), radius: TORUS_RIM_RADIUS, y: TORUS_Y },
    cageRadius: CAGE_RADIUS,
    cageMidY,
    cageBarCount: CAGE_BAR_COUNT,
    cageBarLength: CAGE_BAR_LENGTH,
    ringOffsets: RING_Y_OFFSETS,
    core: { y: COIL_CORE_Y, halfHeight: COIL_HEIGHT / 2, radius: 0.42 },
    floorY: FLOOR_Y
  })

  const poolSlotCount = fxTier === 'full' ? 12 : 6

  const lightning: LightningPool = createLightningPool({
    lite: fxTier !== 'full',
    count: poolSlotCount,
    rim: boltAnchors.rim,
    reach: { min: 1.8, max: 3.2 },
    anchors: boltAnchors
  })
  if (!vfxOff.has('ambient')) group.add(lightning.group)

  // ── VFX systems (overload = same bolt language as charge, scaled up — no pale shell sphere)
  const overloadLightning: OverloadLightning = createOverloadLightning({
    lite: fxTier !== 'full',
    anchors: boltAnchors,
    strikeRadius: CAGE_RADIUS
  })
  if (!vfxOff.has('storm')) group.add(overloadLightning.group)
  const explosionVfx: ExplosionVfx = createExplosionVfx({
    lite: fxTier !== 'full',
    coreY: COIL_CORE_Y,
    disable: vfxOff
  })
  group.add(explosionVfx.group)
  const screenFlash: ScreenFlash = createScreenFlash()
  const flashEnabled = !vfxOff.has('flash')

  // detonate / reset callbacks
  type DetCb = (time: number) => void
  const detonateListeners: DetCb[] = []

  // tick state
  type CoilState = 'intact' | 'detonating'
  let state: CoilState = 'intact'
  const currentAccent = new Color()
  let detonationTime = 0
  let prevTime = -1
  const RESET_LO = 0.005
  let preDetonationShake = 0
  let screenFlashFired = false
  let coilDestroyed = false

  const setCoilGeometryVisible = (visible: boolean) => {
    cageGroup.visible = visible
    basePlate.visible = visible
    legs.visible = visible
    coreGroup.visible = visible
    winding.visible = visible
    torusAssembly.visible = visible
  }

  const setMaterialOpacity = (material: MeshPhysicalMaterial, opacity: number) => {
    material.opacity = clamp01(opacity)
  }

  // While the coil ruptures, its half-faded dark parts must stop writing
  // depth — a 40%-opacity toroid chunk would otherwise clip every additive
  // bolt behind it into hard black cutouts.
  let coilDepthWrite = true
  const setCoilDepthWrite = (enabled: boolean) => {
    if (coilDepthWrite === enabled) return
    coilDepthWrite = enabled
    steelMat.depthWrite = enabled
    torusSteelMat.depthWrite = enabled
    cageSteelMat.depthWrite = enabled
    ringSteelMat.depthWrite = enabled
    legSteelMat.depthWrite = enabled
    finialMat.depthWrite = enabled
    coreMat.depthWrite = enabled
    copperMat.depthWrite = enabled
    baseMat.depthWrite = enabled
  }

  const setPhysicalMaterialEmissive = (
    material: MeshPhysicalMaterial,
    color: Color,
    scalar: number,
    intensity: number
  ) => {
    material.emissive.copy(color).multiplyScalar(scalar)
    material.emissiveIntensity = intensity
  }

  const setCoilVisualIntensity = (value: number, detonationAge = -1) => {
    const v = clamp01(value)
    if (v <= 0) {
      destroyCoilNow()
      return
    }

    if (detonationAge < 0) {
      setCoilGeometryVisible(true)
      setMaterialOpacity(steelMat, v)
      setMaterialOpacity(torusSteelMat, v)
      setMaterialOpacity(cageSteelMat, v)
      setMaterialOpacity(ringSteelMat, v)
      setMaterialOpacity(legSteelMat, v)
      setMaterialOpacity(finialMat, v)
      setMaterialOpacity(coreMat, v)
      setMaterialOpacity(copperMat, v)
      setMaterialOpacity(baseMat, v)
      hotRimMat.opacity *= v
      torusAssembly.scale.setScalar(1)
      cageGroup.scale.setScalar(1)
      coreGroup.scale.setScalar(1)
      winding.scale.setScalar(1)
      return
    }

    const rupture = smoothstep01(detonationAge, COIL_RUPTURE_START, COIL_RUPTURE_END)
    const globalAlive = 1 - smoothstep01(detonationAge, COIL_DESTRUCTION_END - 0.3, COIL_DESTRUCTION_END)
    const topAlive = (1 - smoothstep01(detonationAge, 0.78, 1.7)) * globalAlive
    const cageAlive = (1 - smoothstep01(detonationAge, 0.95, 2.25)) * globalAlive
    const coreAlive = (1 - smoothstep01(detonationAge, 1.18, 2.65)) * globalAlive
    const baseAlive = (1 - smoothstep01(detonationAge, 1.55, COIL_DESTRUCTION_END)) * globalAlive
    const windingAlive = (1 - smoothstep01(detonationAge, 1.05, 2.55)) * globalAlive

    torusAssembly.visible = topAlive * v > 0.025
    cageGroup.visible = cageAlive * v > 0.025
    coreGroup.visible = coreAlive * v > 0.025
    winding.visible = windingAlive * v > 0.025
    basePlate.visible = baseAlive * v > 0.025
    legs.visible = baseAlive * v > 0.025

    setMaterialOpacity(steelMat, v * topAlive)
    setMaterialOpacity(torusSteelMat, v * topAlive)
    setMaterialOpacity(finialMat, v * topAlive)
    setMaterialOpacity(cageSteelMat, v * cageAlive)
    setMaterialOpacity(ringSteelMat, v * cageAlive)
    setMaterialOpacity(coreMat, v * coreAlive)
    setMaterialOpacity(copperMat, v * windingAlive)
    setMaterialOpacity(baseMat, v * baseAlive)
    setMaterialOpacity(legSteelMat, v * baseAlive)
    hotRimMat.opacity *= v * topAlive

    const topBreak = 1 - topAlive
    const cageBreak = 1 - cageAlive
    const coreBreak = 1 - coreAlive
    const windingBreak = 1 - windingAlive
    torusAssembly.position.y = Math.sin(detonationAge * 18) * rupture * 0.026 - topBreak * 0.07
    torusAssembly.rotation.z = Math.sin(detonationAge * 11) * topBreak * 0.16
    cageGroup.rotation.y = Math.sin(detonationAge * 15) * cageBreak * 0.075
    cageGroup.scale.set(1 + cageBreak * 0.045, 1 - cageBreak * 0.07, 1 + cageBreak * 0.045)
    coreGroup.scale.set(1 - coreBreak * 0.18, 1 + coreBreak * 0.08, 1 - coreBreak * 0.18)
    winding.scale.set(1 + windingBreak * 0.055, 1 - windingBreak * 0.09, 1 + windingBreak * 0.055)
  }

  const destroyCoilNow = () => {
    coilDestroyed = true
    setCoilGeometryVisible(false)
    steelMat.opacity = 0
    torusSteelMat.opacity = 0
    cageSteelMat.opacity = 0
    ringSteelMat.opacity = 0
    legSteelMat.opacity = 0
    finialMat.opacity = 0
    coreMat.opacity = 0
    copperMat.opacity = 0
    baseMat.opacity = 0
    hotRimMat.opacity = 0
    steelMat.emissive.setRGB(0, 0, 0)
    torusSteelMat.emissive.setRGB(0, 0, 0)
    cageSteelMat.emissive.setRGB(0, 0, 0)
    ringSteelMat.emissive.setRGB(0, 0, 0)
    legSteelMat.emissive.setRGB(0, 0, 0)
    finialMat.emissive.setRGB(0, 0, 0)
    copperMat.emissive.setRGB(0, 0, 0)
    baseMat.emissive.setRGB(0, 0, 0)
    steelMat.emissiveIntensity = 0
    torusSteelMat.emissiveIntensity = 0
    cageSteelMat.emissiveIntensity = 0
    ringSteelMat.emissiveIntensity = 0
    legSteelMat.emissiveIntensity = 0
    finialMat.emissiveIntensity = 0
    copperMat.emissiveIntensity = 0
    baseMat.emissiveIntensity = 0
    torusAssembly.scale.setScalar(1)
    cageGroup.scale.setScalar(1)
    coreGroup.scale.setScalar(1)
    winding.scale.setScalar(1)
    torusAssembly.rotation.set(0, 0, 0)
    cageGroup.rotation.set(0, 0, 0)
    coreGroup.rotation.set(0, 0, 0)
    winding.rotation.set(0, 0, 0)
    overloadLightning.reset()
    lightning.tick(0, { intensity: 0, activeSlots: 0, modeWeights: {}, reach: { min: 1.8, max: 3.2 }, branchT: 0, colorT: 0, lifeScale: 1, rejitterRate: 0 }, {
      anchors: boltAnchors,
      reach: { min: 1.8, max: 3.2 },
      reachScale: 1
    })
  }

  const restoreCoilNow = () => {
    coilDestroyed = false
    setCoilDepthWrite(true)
    steelMat.opacity = 1
    torusSteelMat.opacity = 1
    cageSteelMat.opacity = 1
    ringSteelMat.opacity = 1
    legSteelMat.opacity = 1
    finialMat.opacity = 1
    coreMat.opacity = 1
    copperMat.opacity = 1
    baseMat.opacity = 1
    hotRimMat.opacity = 0.4
    steelMat.emissiveIntensity = 0
    torusSteelMat.emissiveIntensity = 0
    cageSteelMat.emissiveIntensity = 0
    ringSteelMat.emissiveIntensity = 0
    legSteelMat.emissiveIntensity = 0
    finialMat.emissiveIntensity = 0
    copperMat.emissiveIntensity = 0
    baseMat.emissiveIntensity = 0
    torusAssembly.scale.setScalar(1)
    cageGroup.scale.setScalar(1)
    coreGroup.scale.setScalar(1)
    winding.scale.setScalar(1)
    torusAssembly.rotation.set(0, 0, 0)
    cageGroup.rotation.set(0, 0, 0)
    coreGroup.rotation.set(0, 0, 0)
    winding.rotation.set(0, 0, 0)
    setCoilGeometryVisible(true)
  }

  const detonate = (time: number) => {
    state = 'detonating'
    detonationTime = time
    screenFlashFired = false
    coilDestroyed = false

    const origin = new Vector3(0, COIL_CORE_Y, 0)
    overloadLightning.fire(origin, time)
    explosionVfx.fire(origin, time)
    // Full white flash is delayed until overload reads (see tick).

    for (const cb of detonateListeners) cb(time)
  }

  const resetCoil = () => {
    state = 'intact'
    group.visible = true
    overloadLightning.reset()
    explosionVfx.reset()
    screenFlash.reset()
    screenFlashFired = false
    restoreCoilNow()
    torusAssembly.position.set(0, 0, 0)
    torusAssembly.rotation.set(0, 0, 0)
    cageGroup.position.set(0, 0, 0)
    coreGroup.position.set(0, 0, 0)
    winding.position.set(0, 0, 0)
  }

  const killIntroForFlashHandoff: TeslaCoil['killIntroForFlashHandoff'] = () => {
    preDetonationShake = 0
    screenFlashFired = true
    destroyCoilNow()
    explosionVfx.reset()
    screenFlash.reset()
    group.visible = false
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
      resetCoil()
    }
    const exploded = state === 'detonating'
    const detonationAge = exploded ? time - detonationTime : -1

    setCoilDepthWrite(!(exploded && detonationAge >= COIL_RUPTURE_START))

    const postFlash = exploded && detonationAge >= WHITE_SCREEN_FLASH_AT
    const sceneDissolved =
      exploded && detonationAge >= WHITE_SCREEN_FLASH_AT + COIL_DISSOLVE_AFTER_FLASH
    const destructionProgress =
      exploded ? smoothstep01(detonationAge, COIL_RUPTURE_START, COIL_DESTRUCTION_END) : 0
    const destructionComplete = exploded && (destructionProgress >= 1 || sceneDissolved)

    if (postFlash && !screenFlashFired) {
      if (flashEnabled) screenFlash.fire(time)
      overloadLightning.reset()
      screenFlashFired = true
    }

    currentAccent.copy(scroll.bright > 0.1 ? ACCENT_SURGE : ACCENT_ARC)
    const scrollExplosionEase = smoothstep01(scroll.explosion, 0.06, 0.92)
    const preBurstTension =
      state === 'intact'
        ? clamp01(Math.max(scrollExplosionEase * 0.2 + mCharge * mCharge * 0.8, mCharge * 0.9))
        : 0
    const preBurstShake = reducedMotion ? 0 : preBurstTension * preBurstTension
    preDetonationShake = preBurstShake * (1 - scroll.bright) * 0.85

    if (state === 'intact') {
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
      // Cap/torus stays mechanically fixed — no independent Y lift during bright/CTA.
      torusAssembly.position.y = 0
      torusAssembly.rotation.set(0, 0, 0)
      torusAssembly.visible = intro > 0.02
    } else {
      cageGroup.position.set(0, 0, 0)
      coreGroup.position.set(0, 0, 0)
      winding.position.set(0, 0, 0)
      torusAssembly.position.set(0, 0, 0)
      torusAssembly.rotation.set(0, 0, 0)
      torusAssembly.visible = intro > 0.02 && !coilDestroyed && !destructionComplete
    }

    const idlePulse = 0.5 + 0.5 * Math.sin(time * 1.4)
    const rimAlive = (1 - smoothstep01(scroll.explosion, 0.3, 0.85)) * intro
    const speckSuppress =
      exploded && !reducedMotion ? 1 - smoothstep01(scroll.overload, 0.06, 0.42) : 1
    hotRimMat.opacity =
      (0.18 + idlePulse * 0.12 + intensity * 0.7 + mCharge * 0.52) * rimAlive * speckSuppress

    const detonationFlash =
      exploded ? Math.max(0, 1 - (time - detonationTime) * 1.2) : 0
    if (!coilDestroyed) {
      // Steel: cold induction glow while charging; under the blast it blends
      // toward physical metal heat — the only sanctioned warmth in the hero.
      // The surge tracks the FULL overload envelope (~4s), not just the brief
      // detonation flash — cold dark metal inside a blinding storm reads as
      // black cutouts.
      const surge = Math.max(detonationFlash, scroll.overload * 0.8)
      const induction = intensity * 0.06 + mCharge * 0.14 + scroll.overload * 0.3
      heatColor(surge * 0.85, tmpHeat)
      const flashMix = surge * 0.8
      setPhysicalMaterialEmissive(steelMat, currentAccent, induction, 1)
      steelMat.emissive.lerp(tmpHeat, flashMix)
      setPhysicalMaterialEmissive(torusSteelMat, currentAccent, induction * 1.2, 1)
      torusSteelMat.emissive.lerp(tmpHeat, flashMix)
      setPhysicalMaterialEmissive(cageSteelMat, currentAccent, induction * 1.1, 1)
      cageSteelMat.emissive.lerp(tmpHeat, flashMix)
      setPhysicalMaterialEmissive(ringSteelMat, currentAccent, induction * 1.15, 1)
      ringSteelMat.emissive.lerp(tmpHeat, flashMix)
      setPhysicalMaterialEmissive(legSteelMat, currentAccent, induction * 0.85, 1)
      legSteelMat.emissive.lerp(tmpHeat, flashMix)
      setPhysicalMaterialEmissive(finialMat, currentAccent, induction, 1)
      finialMat.emissive.lerp(tmpHeat, flashMix)

      // Copper heats Planckian-only (never blue): imperceptible dark red at
      // idle, climbing to orange-white as charge/overload rises.
      const copperT = clamp01(
        intensity * 0.25 + mCharge * 0.35 + detonationFlash + scroll.overload * 0.8
      )
      heatColor(copperT, tmpCopperHeat)
      copperMat.emissive
        .copy(tmpCopperHeat)
        .multiplyScalar(copperT * (0.3 + scroll.overload * 0.9 + detonationFlash * 0.6))
      copperMat.emissiveIntensity = 1

      // Base: cold electronics underglow, catching blast heat at detonation.
      const baseDrive = clamp01(intensity * 0.6 + mCharge * 0.8)
      baseMat.emissive.setRGB(baseDrive * 0.05, baseDrive * 0.14, baseDrive * 0.32)
      baseMat.emissive.lerp(tmpHeat, detonationFlash * 0.7)
      baseMat.emissiveIntensity = intensity * 0.3 + detonationFlash * 0.6 + mCharge * 0.45
    }

    if (destructionComplete) {
      destroyCoilNow()
    } else if (exploded) {
      setCoilVisualIntensity(intro, detonationAge)
    } else {
      setCoilVisualIntensity(intro)
    }

    const boltDrive = clamp01(0.12 + mCharge * 0.88 + scroll.explosion * 0.1)
    const boltIntensity =
      intro > 0.05 && !coilDestroyed && !sceneDissolved
        ? exploded
          ? clamp01(intensity * boltDrive * 0.42 + scroll.overload * 0.82 + mCharge * 0.12)
          : intensity * boltDrive
        : 0

    const profile = buildChargeBoltProfile(
      { manualCharge: mCharge, signal: scroll.signal, explosion: scroll.explosion },
      preBurstShake,
      poolSlotCount
    )
    profile.intensity = boltIntensity > 0 ? Math.max(profile.intensity, boltIntensity) : 0

    const endpointJitter = reducedMotion ? ZERO_JITTER : cageGroup.position
    const pickCtx: PickContext = {
      anchors: boltAnchors,
      reach: profile.reach,
      reachScale: 1,
      endpointJitter: preBurstShake > 0 ? endpointJitter : undefined
    }

    const cageAlive =
      exploded && detonationAge >= 0
        ? (1 - smoothstep01(detonationAge, 0.95, 2.25)) *
          (1 - smoothstep01(detonationAge, COIL_DESTRUCTION_END - 0.3, COIL_DESTRUCTION_END))
        : 1
    const overloadPickCtx: PickContext = {
      anchors: boltAnchors,
      reach: { min: 1.8, max: 3.2 },
      reachScale: 1,
      endpointJitter: reducedMotion ? undefined : cageGroup.position,
      cageAlive,
      reducedMotion
    }

    overloadLightning.tick(
      time,
      dt,
      coilDestroyed || sceneDissolved ? 0 : scroll.overload,
      reducedMotion,
      overloadPickCtx
    )
    explosionVfx.tick(
      time,
      dt,
      detonationAge,
      scroll.overload,
      scroll.bright,
      sceneDissolved,
      reducedMotion
    )
    screenFlash.tick(time, dt)

    // shake is now applied to the camera (Loop reads shakeAmount() and feeds it to applyCameraShake)
    // group offset shake removed — keep group at origin
    group.position.set(0, 0, 0)

    // glow tint: sky-blue at idle, bleaching toward white-hot with charge +
    // overload (core channel stays white in the shader)
    tmpBoltColor.copy(BOLT_EDGE)
    tmpBoltColor.lerp(BOLT_CORE, clamp01(mCharge * 0.40 + scroll.overload * 0.62))
    lightning.setColor(tmpBoltColor)
    lightning.tick(time, profile, pickCtx)
  }

  const renderOverlay: TeslaCoil['renderOverlay'] = (renderer) => {
    explosionVfx.renderOverlay(renderer)
    screenFlash.render(renderer)
  }

  const onDetonate: TeslaCoil['onDetonate'] = (cb) => {
    detonateListeners.push(cb)
  }

  const shakeAmount: TeslaCoil['shakeAmount'] = () =>
    Math.max(overloadLightning.shakeAmount(), preDetonationShake)

  const dispose = () => {
    lightning.dispose()
    overloadLightning.dispose()
    explosionVfx.dispose()
    screenFlash.dispose()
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
    torusSteelMat.dispose()
    cageSteelMat.dispose()
    ringSteelMat.dispose()
    legSteelMat.dispose()
    finialMat.dispose()
    coreMat.dispose()
    copperMat.dispose()
    baseMat.dispose()
    hotRimMat.dispose()
  }

  return { group, tick, renderOverlay, killIntroForFlashHandoff, onDetonate, shakeAmount, dispose }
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
