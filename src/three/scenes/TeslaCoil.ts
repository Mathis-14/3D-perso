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
  Vector3
} from 'three'
import type { PointerState } from '../interactions'
import type { ScrollState } from '../core/Loop'
import { createLightningPool, type LightningPool } from './lightning/LightningPool'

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

  // ── secondary coil + copper winding (the post)
  const coreGeom = new CylinderGeometry(0.42, 0.42, COIL_HEIGHT, 64)
  const coreMesh = new Mesh(coreGeom, coreMat)
  coreMesh.position.y = COIL_CORE_Y
  group.add(coreMesh)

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

  // ── lightning: radial outward bolts from the torus rim
  const lightning: LightningPool = createLightningPool({
    rim: { center: new Vector3(0, TORUS_Y, 0), radius: TORUS_RIM_RADIUS, y: TORUS_Y },
    reach: { min: 1.8, max: 3.2 }
  })
  group.add(lightning.group)

  // tick state
  const currentAccent = new Color()

  const tick: TeslaCoil['tick'] = (time, scroll, pointer, reducedMotion) => {
    // reveal: hidden at scroll 0 (only the title shows), materializes as soon as scroll begins,
    // fully present by the time the signal band kicks in (progress ≥ 0.18)
    const reveal = smoothstep01(scroll.progress, 0.005, 0.18)
    group.visible = reveal > 0.001
    if (reveal <= 0.001) {
      lightning.tick(time, 0)
      return
    }

    // subtle scale-in + slight rise as the coil emerges
    const s = 0.92 + reveal * 0.08
    group.scale.set(s, s, s)
    group.position.y = (reveal - 1) * 0.18

    const intensity = clamp01(scroll.signal * 0.5 + scroll.explosion * 0.5) * reveal
    const intro = 1 - scroll.distral

    currentAccent.copy(scroll.distral > 0.1 ? accentDistral : accentVermillion)

    // torus assembly: subtle vibration that grows with intensity
    const wobble = intensity * 0.008 * (1 - scroll.explosion * 0.4)
    if (!reducedMotion) {
      torusAssembly.position.x = Math.sin(time * 22) * wobble + pointer.current.x * 0.04
      torusAssembly.position.z = Math.cos(time * 19) * wobble * 0.6
    } else {
      torusAssembly.position.x = 0
      torusAssembly.position.z = 0
    }

    // torus assembly drifts up off-frame in distral phase
    const lift = scroll.distral * 1.4 + scroll.cta * 0.6
    torusAssembly.position.y = lift
    torusAssembly.visible = intro > 0.02

    // hot rim opacity ramps with intensity
    hotRimMat.opacity = (0.35 + intensity * 0.65) * intro

    // steel emissive on torus, bars, rings, legs ramps faintly with intensity
    steelMat.emissive.copy(currentAccent).multiplyScalar(intensity * 0.18)
    steelMat.emissiveIntensity = 1

    // copper winding picks up bloom highlights as intensity grows
    copperMat.emissive.copy(currentAccent).multiplyScalar(intensity * 0.12)
    copperMat.emissiveIntensity = 1

    // base plate warmth — preserves the "energy gathers" beat from the old anchor disc
    baseMat.emissive.setRGB(intensity * 0.65, intensity * 0.18, intensity * 0.05)
    baseMat.emissiveIntensity = intensity * 0.45

    // cage and base hide post-breach (chunks will spawn here in phase 5)
    cageGroup.visible = scroll.explosion < 0.94
    basePlate.visible = scroll.explosion < 0.94
    legs.visible = scroll.explosion < 0.94

    // lightning: radial outward bolts only fire while the torus is in frame
    lightning.setColor(scroll.distral > 0.1 ? boltCoreDistral : boltCoreIntro)
    lightning.tick(time, intro > 0.05 ? intensity : 0)
  }

  const dispose = () => {
    lightning.dispose()
    topPlateGeom.dispose()
    torusGeom.dispose()
    finialGeom.dispose()
    rimPointGeom.dispose()
    coreGeom.dispose()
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
