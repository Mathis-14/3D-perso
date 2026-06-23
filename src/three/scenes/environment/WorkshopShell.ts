import {
  BoxGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  type Material
} from 'three'
import { WINDOW_LIGHT } from '../../palette'
import type { ScrollState } from '../../core/Loop'
import type { SceneTier } from './detectSceneTier'
import {
  BACK_NARROW_WINDOW_HEIGHT,
  BACK_NARROW_WINDOW_WIDTH,
  BACK_WALL_Z,
  CEILING_GARNISH_X,
  CEILING_GARNISH_Y,
  CEILING_GARNISH_Z,
  ROOM_DEPTH,
  ROOM_HEIGHT,
  ROOM_WIDTH,
  SIDE_WALL_X,
  SIDE_WINDOW_HEIGHT,
  SIDE_WINDOW_WIDTH,
  SIDE_WINDOW_Z,
  WINDOW_HEIGHT,
  WINDOW_WIDTH,
  WINDOW_Y
} from './stageConstants'
import {
  createBeamMaterial,
  createBrickWallMaterial,
  createFrostedWindowMaterial,
  createIronBandMaterial,
  createMullionMaterial,
  createWindowFrameMaterial,
  effectiveWindowBoost
} from './workshopMaterials'

export interface WorkshopShell {
  group: Group
  windowMaterials: MeshPhysicalMaterial[]
  woodMaterials: MeshStandardMaterial[]
  tickWindowIntensity: (time: number, scroll: ScrollState, reducedMotion: boolean) => void
  dispose: () => void
}

function trackDispose(
  geometries: Set<{ dispose: () => void }>,
  materials: Set<Material>,
  geometry: { dispose: () => void },
  material: Material
) {
  geometries.add(geometry)
  materials.add(material)
}

function addFramedWindow(
  group: Group,
  geometries: Set<{ dispose: () => void }>,
  materials: Set<Material>,
  windowMaterials: MeshPhysicalMaterial[],
  x: number,
  width: number,
  height: number
) {
  const frameMaterial = createWindowFrameMaterial()
  const windowMaterial = createFrostedWindowMaterial()
  windowMaterials.push(windowMaterial)

  const frameGeometry = new BoxGeometry(width + 0.24, height + 0.24, 0.06)
  const frame = new Mesh(frameGeometry, frameMaterial)
  frame.position.set(x, WINDOW_Y, BACK_WALL_Z + 0.04)
  group.add(frame)
  trackDispose(geometries, materials, frameGeometry, frameMaterial)

  const paneInsetW = (width * 0.92) / 3
  const paneInsetH = (height * 0.92) / 2
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const paneGeometry = new PlaneGeometry(paneInsetW * 0.94, paneInsetH * 0.94)
      const pane = new Mesh(paneGeometry, windowMaterial)
      const colOffset = (col - 1) * (width * 0.92) / 3
      const rowOffset = (row === 0 ? 0.25 : -0.25) * height * 0.92
      pane.position.set(x + colOffset, WINDOW_Y + rowOffset, BACK_WALL_Z + 0.02)
      group.add(pane)
      trackDispose(geometries, materials, paneGeometry, windowMaterial)
    }
  }

  const mullionMaterial = createMullionMaterial()
  const barW = 0.06
  const hMullionGeometry = new BoxGeometry(width * 0.92, barW, 0.12)
  const hMullion = new Mesh(hMullionGeometry, mullionMaterial)
  hMullion.position.set(x, WINDOW_Y, BACK_WALL_Z + 0.06)
  group.add(hMullion)
  trackDispose(geometries, materials, hMullionGeometry, mullionMaterial)

  for (const colOffset of [-width / 3, width / 3]) {
    const vMullionGeometry = new BoxGeometry(barW, height * 0.92, 0.12)
    const vMullion = new Mesh(vMullionGeometry, mullionMaterial)
    vMullion.position.set(x + colOffset, WINDOW_Y, BACK_WALL_Z + 0.06)
    group.add(vMullion)
    trackDispose(geometries, materials, vMullionGeometry, mullionMaterial)
  }
}

function addSideWallWindow(
  group: Group,
  geometries: Set<{ dispose: () => void }>,
  materials: Set<Material>,
  windowMaterials: MeshPhysicalMaterial[],
  side: 'left' | 'right',
  z: number,
  width: number,
  height: number
) {
  const frameMaterial = createWindowFrameMaterial()
  const windowMaterial = createFrostedWindowMaterial()
  windowMaterials.push(windowMaterial)
  const wallX = side === 'left' ? -SIDE_WALL_X : SIDE_WALL_X
  const rotY = side === 'left' ? Math.PI / 2 : -Math.PI / 2
  const inset = side === 'left' ? 0.04 : -0.04

  const frameGeometry = new BoxGeometry(width + 0.24, height + 0.24, 0.06)
  const frame = new Mesh(frameGeometry, frameMaterial)
  frame.position.set(wallX + inset, WINDOW_Y, z)
  frame.rotation.y = rotY
  group.add(frame)
  trackDispose(geometries, materials, frameGeometry, frameMaterial)

  const paneInsetW = (width * 0.92) / 3
  const paneInsetH = (height * 0.92) / 2
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const paneGeometry = new PlaneGeometry(paneInsetW * 0.94, paneInsetH * 0.94)
      const pane = new Mesh(paneGeometry, windowMaterial)
      const colOffset = (col - 1) * (width * 0.92) / 3
      const rowOffset = (row === 0 ? 0.25 : -0.25) * height * 0.92
      pane.position.set(wallX + inset * 0.5, WINDOW_Y + rowOffset, z + colOffset)
      pane.rotation.y = rotY
      group.add(pane)
      trackDispose(geometries, materials, paneGeometry, windowMaterial)
    }
  }

  const mullionMaterial = createMullionMaterial()
  const barW = 0.06
  const hMullionGeometry = new BoxGeometry(width * 0.92, barW, 0.12)
  const hMullion = new Mesh(hMullionGeometry, mullionMaterial)
  hMullion.position.set(wallX + inset, WINDOW_Y, z)
  hMullion.rotation.y = rotY
  group.add(hMullion)
  trackDispose(geometries, materials, hMullionGeometry, mullionMaterial)

  for (const colOffset of [-width / 3, width / 3]) {
    const vMullionGeometry = new BoxGeometry(barW, height * 0.92, 0.12)
    const vMullion = new Mesh(vMullionGeometry, mullionMaterial)
    vMullion.position.set(wallX + inset, WINDOW_Y, z + colOffset)
    vMullion.rotation.y = rotY
    group.add(vMullion)
    trackDispose(geometries, materials, vMullionGeometry, mullionMaterial)
  }
}

function addCeilingGarnish(
  group: Group,
  geometries: Set<{ dispose: () => void }>,
  materials: Set<Material>
) {
  const ironMaterial = createIronBandMaterial()
  const ropeMaterial = createBeamMaterial()

  const pulleyGeometry = new BoxGeometry(0.28, 0.18, 0.22)
  const pulley = new Mesh(pulleyGeometry, ironMaterial)
  pulley.position.set(CEILING_GARNISH_X, CEILING_GARNISH_Y, CEILING_GARNISH_Z)
  group.add(pulley)
  trackDispose(geometries, materials, pulleyGeometry, ironMaterial)

  const ropeGeometry = new BoxGeometry(0.025, 1.4, 0.025)
  const rope = new Mesh(ropeGeometry, ropeMaterial)
  rope.position.set(CEILING_GARNISH_X, CEILING_GARNISH_Y - 0.85, CEILING_GARNISH_Z)
  group.add(rope)
  trackDispose(geometries, materials, ropeGeometry, ropeMaterial)

  const bobGeometry = new BoxGeometry(0.12, 0.22, 0.12)
  const bob = new Mesh(bobGeometry, ironMaterial)
  bob.position.set(CEILING_GARNISH_X, CEILING_GARNISH_Y - 1.55, CEILING_GARNISH_Z)
  group.add(bob)
  trackDispose(geometries, materials, bobGeometry, ironMaterial)
}

export function createWorkshopShell(tier: SceneTier): WorkshopShell {
  const group = new Group()
  const brickMaterial = createBrickWallMaterial()
  const beamMaterial = createBeamMaterial()
  const woodMaterials: MeshStandardMaterial[] = [brickMaterial, beamMaterial]
  const geometries = new Set<{ dispose: () => void }>()
  const materials = new Set<Material>()
  const windowMaterials: MeshPhysicalMaterial[] = []

  const backWallGeometry = new PlaneGeometry(ROOM_WIDTH, ROOM_HEIGHT)
  const backWall = new Mesh(backWallGeometry, brickMaterial)
  backWall.position.set(0, ROOM_HEIGHT / 2 - 1.2, BACK_WALL_Z)
  group.add(backWall)
  trackDispose(geometries, materials, backWallGeometry, brickMaterial)

  if (tier === 'full') {
    const sideWallGeometry = new PlaneGeometry(ROOM_DEPTH, ROOM_HEIGHT)
    const leftWall = new Mesh(sideWallGeometry, brickMaterial)
    leftWall.rotation.y = Math.PI / 2
    leftWall.position.set(-SIDE_WALL_X, ROOM_HEIGHT / 2 - 1.2, 0)
    group.add(leftWall)
    trackDispose(geometries, materials, sideWallGeometry, brickMaterial)

    const rightWallGeometry = new PlaneGeometry(ROOM_DEPTH, ROOM_HEIGHT)
    const rightWall = new Mesh(rightWallGeometry, brickMaterial)
    rightWall.rotation.y = -Math.PI / 2
    rightWall.position.set(SIDE_WALL_X, ROOM_HEIGHT / 2 - 1.2, 0)
    group.add(rightWall)
    trackDispose(geometries, materials, rightWallGeometry, brickMaterial)

    for (const x of [-4.2, 4.2]) {
      addFramedWindow(
        group,
        geometries,
        materials,
        windowMaterials,
        x,
        BACK_NARROW_WINDOW_WIDTH,
        BACK_NARROW_WINDOW_HEIGHT
      )
    }

    addSideWallWindow(group, geometries, materials, windowMaterials, 'left', SIDE_WINDOW_Z, SIDE_WINDOW_WIDTH, SIDE_WINDOW_HEIGHT)
    addSideWallWindow(group, geometries, materials, windowMaterials, 'right', SIDE_WINDOW_Z, SIDE_WINDOW_WIDTH, SIDE_WINDOW_HEIGHT)

    addCeilingGarnish(group, geometries, materials)
  } else {
    const liteWidth = WINDOW_WIDTH * 1.15
    addFramedWindow(group, geometries, materials, windowMaterials, 0, liteWidth, WINDOW_HEIGHT)
  }

  const beamY = ROOM_HEIGHT - 1.35
  const beamGeometry = new BoxGeometry(0.38, 0.28, ROOM_DEPTH * 0.82)
  for (const x of [-7.5, -2.5, 2.5, 7.5]) {
    const beam = new Mesh(beamGeometry, beamMaterial)
    beam.position.set(x, beamY, 0)
    group.add(beam)
  }
  trackDispose(geometries, materials, beamGeometry, beamMaterial)

  const shaftBaseOpacity = 0.17
  const shaftMaterial = new MeshBasicMaterial({
    color: WINDOW_LIGHT,
    transparent: true,
    opacity: shaftBaseOpacity,
    depthWrite: false
  })
  const shaftHeight = ROOM_HEIGHT * 0.68
  const shaftGeometry = new PlaneGeometry(SIDE_WINDOW_WIDTH * 0.75, shaftHeight)

  if (tier === 'full') {
    for (const side of ['left', 'right'] as const) {
      const shaft = new Mesh(shaftGeometry, shaftMaterial)
      const wallX = side === 'left' ? -SIDE_WALL_X + 1.6 : SIDE_WALL_X - 1.6
      shaft.position.set(wallX, WINDOW_Y - shaftHeight * 0.35, SIDE_WINDOW_Z)
      shaft.rotation.y = side === 'left' ? Math.PI / 2 : -Math.PI / 2
      group.add(shaft)
    }
  } else {
    const liteShaftGeometry = new PlaneGeometry(WINDOW_WIDTH * 0.9, shaftHeight)
    const shaft = new Mesh(liteShaftGeometry, shaftMaterial)
    shaft.position.set(0, WINDOW_Y - shaftHeight * 0.35, BACK_WALL_Z + 1.8)
    group.add(shaft)
    trackDispose(geometries, materials, liteShaftGeometry, shaftMaterial)
  }
  trackDispose(geometries, materials, shaftGeometry, shaftMaterial)

  const tickWindowIntensity: WorkshopShell['tickWindowIntensity'] = (time, scroll, reducedMotion) => {
    const windowBoost = effectiveWindowBoost(scroll)
    const base = tier === 'full' ? 0.66 : 0.38
    const target = base + windowBoost * 0.55
    const intensity = reducedMotion
      ? target
      : target * (0.92 + 0.08 * Math.sin(time * 1.7))

    for (const material of windowMaterials) {
      material.emissiveIntensity = intensity
    }

    const isIdle = scroll.signal < 0.05 && scroll.overload < 0.05
    const fogDensity = isIdle ? 0.046 * 0.92 : 0.046
    shaftMaterial.opacity = Math.min(
      0.28,
      (shaftBaseOpacity + 0.03) * (0.9 + windowBoost * 0.42) * (1 + fogDensity * 4)
    )
  }

  const dispose = () => {
    for (const geometry of geometries) geometry.dispose()
    for (const material of materials) material.dispose()
  }

  return { group, windowMaterials, woodMaterials, tickWindowIntensity, dispose }
}
