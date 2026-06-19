import {
  Color,
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type WebGLRenderer
} from 'three'
import type { PointerState } from '../interactions'
import type { ScrollState } from '../core/Loop'
import { WHITE_SCREEN_FLASH_AT } from '../core/detonationTiming'
import { createLightningPool, type LightningPool } from './lightning/LightningPool'
import {
  buildChargeBoltProfile,
  createRailingAnchors,
  type PickContext
} from './lightning/boltTargeting'
import { createScreenFlash, type ScreenFlash } from './coil/ScreenFlash'
import { createOverloadLightning, type OverloadLightning } from './coil/OverloadLightning'
import { createStrikeEventBuffer, type StrikeEventBuffer } from './coil/StrikeEventBuffer'
import { createExplosionVfx, type ExplosionVfx } from './coil/ExplosionVfx'
import { createElectrostaticPapers, type ElectrostaticPapers } from './coil/ElectrostaticPapers'
import { createOverloadSmoke, type OverloadSmoke } from './coil/OverloadSmoke'
import { createCoilPedestal } from './coil/createCoilPedestal'
import { createCoilColumnCore } from './coil/createCoilColumnCore'
import { createCoilSidePipe } from './coil/createCoilSidePipe'
import { createCoilTorusDetail } from './coil/createCoilTorusDetail'
import { createWorkshopRailing } from './coil/createWorkshopRailing'
import { createSecondaryBandRings } from './coil/createSecondaryBandRings'
import { createCoilVisualController } from './coil/teslaCoilVisualState'
import {
  COIL_CORE_RADIUS,
  COIL_CORE_Y,
  COIL_DESTRUCTION_END,
  COIL_DISSOLVE_AFTER_FLASH,
  COIL_HEIGHT,
  COIL_RUPTURE_START,
  COPPER_HEAT_CHARGE_WEIGHT,
  COPPER_HEAT_INTENSITY_WEIGHT,
  FINIAL_VISIBLE,
  FINIAL_Y,
  FLOOR_Y,
  FX_TIER_WIDTH_PX,
  HOT_RIM_COUNT,
  POST_COUNT,
  RAILING_RADIUS,
  RAIL_Y,
  SECONDARY_RING_ANCHORS,
  TOP_PLATE_RADIUS,
  TOP_PLATE_THICKNESS,
  TOP_PLATE_Y,
  TORUS_RIM_RADIUS,
  TORUS_TUBE_RADIUS,
  TORUS_Y
} from './coil/teslaCoilConstants'
import {
  applyCoilSurfaceMaps as bindCoilSurfaceMaps,
  applyPedestalSurfaceMaps,
  applyRailingSurfaceMaps,
  applySidePipeMaterials,
  type CoilSurfaceMapSet
} from './coil/createCoilSurfaceMaps'
import {
  applyCopperHeat,
  createTeslaCoilMaterials
} from './coil/teslaCoilMaterials'
import { ACCENT_ARC, ACCENT_SURGE, BOLT_CORE, BOLT_EDGE, heatColor } from '../palette'
import { createTeslaCoilTick } from './coil/teslaCoilTick'

const tmpBoltColor = new Color()
const tmpHeat = new Color()
const tmpCopperHeat = new Color()

export interface TeslaCoil {
  group: Group
  applyCoilSurfaceMaps: (maps: CoilSurfaceMapSet) => void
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

function detectFxTier(): 'full' | 'lite' {
  if (typeof window === 'undefined') return 'full'
  return window.innerWidth < FX_TIER_WIDTH_PX ? 'lite' : 'full'
}

function disabledVfx(): Set<string> {
  if (typeof window === 'undefined') return new Set()
  const v = new URLSearchParams(window.location.search).get('novfx')
  const set = new Set(v ? v.split(',') : [])
  if (set.size > 0) console.info('[hero] novfx active:', [...set].join(','))
  return set
}

export function createTeslaCoil(): TeslaCoil {
  const group = new Group()
  const fxTier = detectFxTier()

  const mats = createTeslaCoilMaterials()
  let coilMaps: CoilSurfaceMapSet | null = null
  let applyCoilSurfaceMaps: TeslaCoil['applyCoilSurfaceMaps'] = () => undefined

  const {
    platform: platformMat,
    torus: torusMat,
    copper: copperMat,
    core: coreMat,
    finial: finialMat,
    hotRim: hotRimMat
  } = mats

  const torusAssembly = new Group()

  const topPlateGeom = new CylinderGeometry(TOP_PLATE_RADIUS, TOP_PLATE_RADIUS, TOP_PLATE_THICKNESS, 48)
  const topPlate = new Mesh(topPlateGeom, platformMat)
  topPlate.position.y = TOP_PLATE_Y
  torusAssembly.add(topPlate)

  const torusGeom = new TorusGeometry(TORUS_RIM_RADIUS, TORUS_TUBE_RADIUS, 24, 96)
  const torus = new Mesh(torusGeom, torusMat)
  torus.rotation.x = Math.PI / 2
  torus.position.y = TORUS_Y
  torusAssembly.add(torus)

  const finialGeom = new CylinderGeometry(0.045, 0.045, 0.22, 16)
  const finial = new Mesh(finialGeom, finialMat)
  finial.position.y = FINIAL_Y
  finial.visible = FINIAL_VISIBLE
  torusAssembly.add(finial)

  const rimPointGeom = new SphereGeometry(0.018, 12, 8)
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

  const torusDetail = createCoilTorusDetail(torusMat, platformMat)
  torusAssembly.add(torusDetail.group)

  group.add(torusAssembly)

  const coreMatInsulation = coreMat.clone()
  coreMatInsulation.color.set('#060504')
  const columnCore = createCoilColumnCore(coreMatInsulation)
  const coreGroup = columnCore.group
  group.add(coreGroup)

  const pedestal = createCoilPedestal(fxTier !== 'full')
  group.add(pedestal.platformGroup)
  group.add(pedestal.barrelGroup)

  const sidePipe = createCoilSidePipe(fxTier !== 'full', copperMat)
  pedestal.platformGroup.add(sidePipe.group)

  const bandRings = createSecondaryBandRings(copperMat, fxTier !== 'full')
  const { bandStackGroup } = bandRings
  group.add(bandStackGroup)

  const railing = createWorkshopRailing(fxTier !== 'full', mats.cageSteel)
  const { railingGroup, railingMat } = railing
  group.add(railingGroup)

  applyCoilSurfaceMaps = (maps) => {
    coilMaps = maps
    bindCoilSurfaceMaps(mats, maps)
    applyRailingSurfaceMaps(railingMat, maps)
    applyPedestalSurfaceMaps(pedestal, maps)
    applySidePipeMaterials(sidePipe.pipeMat, sidePipe.valveMat, maps)
  }
  if (coilMaps) applyCoilSurfaceMaps(coilMaps)

  const vfxOff = disabledVfx()

  const boltAnchors = createRailingAnchors({
    rim: { center: new Vector3(0, TORUS_Y, 0), radius: TORUS_RIM_RADIUS, y: TORUS_Y },
    railingRadius: RAILING_RADIUS,
    railingMidY: RAIL_Y,
    postCount: POST_COUNT,
    ringOffsets: [0],
    core: { y: COIL_CORE_Y, halfHeight: COIL_HEIGHT / 2, radius: COIL_CORE_RADIUS },
    floorY: FLOOR_Y,
    secondaryRings: SECONDARY_RING_ANCHORS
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

  const strikeEventBuffer: StrikeEventBuffer = createStrikeEventBuffer({
    lite: fxTier !== 'full'
  })
  if (!vfxOff.has('strikes')) group.add(strikeEventBuffer.group)

  const overloadLightning: OverloadLightning = createOverloadLightning({
    lite: fxTier !== 'full',
    anchors: boltAnchors,
    strikeRadius: RAILING_RADIUS,
    strikeBuffer: vfxOff.has('strikes') ? undefined : strikeEventBuffer
  })
  if (!vfxOff.has('storm')) group.add(overloadLightning.group)
  const explosionVfx: ExplosionVfx = createExplosionVfx({
    lite: fxTier !== 'full',
    coreY: COIL_CORE_Y,
    disable: vfxOff
  })
  group.add(explosionVfx.group)
  const electrostaticPapers: ElectrostaticPapers | null =
    fxTier === 'full' && !vfxOff.has('papers')
      ? createElectrostaticPapers({ coreY: COIL_CORE_Y })
      : null
  if (electrostaticPapers) group.add(electrostaticPapers.group)
  const overloadSmoke: OverloadSmoke = createOverloadSmoke({ lite: fxTier !== 'full' })
  if (!vfxOff.has('smoke')) group.add(overloadSmoke.group)
  const screenFlash: ScreenFlash = createScreenFlash()
  const flashEnabled = !vfxOff.has('flash')

  type DetCb = (time: number) => void
  const detonateListeners: DetCb[] = []

  const visual = createCoilVisualController({
    railingGroup,
    pedestal,
    coreGroup,
    bandStackGroup,
    torusAssembly,
    platformMat,
    torusMat,
    railingMat,
    finialMat,
    coreMat,
    copperMat,
    hotRimMat,
    overloadLightning,
    lightning,
    strikeEventBuffer,
    boltAnchors
  })

  const {
    setCoilDepthWrite,
    setCoilVisualIntensity,
    destroyCoilNow,
    restoreCoilNow
  } = visual

  type CoilState = 'intact' | 'detonating'
  let state: CoilState = 'intact'
  const currentAccent = new Color()
  let detonationTime = 0
  let prevTime = -1
  const RESET_LO = 0.005
  let preDetonationShake = 0
  let screenFlashFired = false

  const setPhysicalMaterialEmissive = (
    material: MeshPhysicalMaterial,
    color: Color,
    scalar: number,
    intensity: number
  ) => {
    material.emissive.copy(color).multiplyScalar(scalar)
    material.emissiveIntensity = intensity
  }

  const detonate = (time: number) => {
    state = 'detonating'
    detonationTime = time
    screenFlashFired = false

    const origin = new Vector3(0, COIL_CORE_Y, 0)
    overloadLightning.fire(origin, time)
    explosionVfx.fire(origin, time)
    electrostaticPapers?.fire(origin, time)
    overloadSmoke.fire(origin)

    for (const cb of detonateListeners) cb(time)
  }

  const resetCoil = () => {
    state = 'intact'
    group.visible = true
    overloadLightning.reset()
    strikeEventBuffer.reset()
    explosionVfx.reset()
    electrostaticPapers?.reset()
    overloadSmoke.reset()
    screenFlash.reset()
    screenFlashFired = false
    restoreCoilNow()
    torusAssembly.position.set(0, 0, 0)
    torusAssembly.rotation.set(0, 0, 0)
    railingGroup.position.set(0, 0, 0)
    coreGroup.position.set(0, 0, 0)
    bandStackGroup.position.set(0, 0, 0)
  }

  const killIntroForFlashHandoff: TeslaCoil['killIntroForFlashHandoff'] = () => {
    preDetonationShake = 0
    screenFlashFired = true
    destroyCoilNow()
    strikeEventBuffer.reset()
    explosionVfx.reset()
    electrostaticPapers?.reset()
    overloadSmoke.reset()
    screenFlash.reset()
    group.visible = false
  }

  const tick = createTeslaCoilTick({
    group,
    state: () => state,
    setState: (s) => {
      state = s
    },
    visual,
    torusAssembly,
    railingGroup,
    coreGroup,
    bandStackGroup,
    platformMat,
    torusMat,
    railingMat,
    finialMat,
    copperMat,
    pedestal,
    hotRimMat,
    lightning,
    overloadLightning,
    strikeEventBuffer,
    explosionVfx,
    electrostaticPapers,
    overloadSmoke,
    screenFlash,
    boltAnchors,
    poolSlotCount,
    flashEnabled,
    currentAccent,
    detonationTime: () => detonationTime,
    setDetonationTime: (t) => {
      detonationTime = t
    },
    prevTime: () => prevTime,
    setPrevTime: (t) => {
      prevTime = t
    },
    resetLo: RESET_LO,
    preDetonationShake: () => preDetonationShake,
    setPreDetonationShake: (v) => {
      preDetonationShake = v
    },
    screenFlashFired: () => screenFlashFired,
    setScreenFlashFired: (v) => {
      screenFlashFired = v
    },
    setCoilDepthWrite,
    setCoilVisualIntensity,
    destroyCoilNow,
    setPhysicalMaterialEmissive,
    detonate,
    resetCoil,
    tmpBoltColor,
    tmpHeat,
    tmpCopperHeat
  })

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
    strikeEventBuffer.dispose()
    explosionVfx.dispose()
    electrostaticPapers?.dispose()
    overloadSmoke.dispose()
    screenFlash.dispose()
    pedestal.dispose()
    railing.dispose()
    bandRings.dispose()
    columnCore.dispose()
    torusDetail.dispose()
    sidePipe.dispose()
    topPlateGeom.dispose()
    torusGeom.dispose()
    finialGeom.dispose()
    rimPointGeom.dispose()
    platformMat.dispose()
    torusMat.dispose()
    railingMat.dispose()
    finialMat.dispose()
    coreMat.dispose()
    coreMatInsulation.dispose()
    copperMat.dispose()
    hotRimMat.dispose()
  }

  return {
    group,
    applyCoilSurfaceMaps,
    tick,
    renderOverlay,
    killIntroForFlashHandoff,
    onDetonate,
    shakeAmount,
    dispose
  }
}
