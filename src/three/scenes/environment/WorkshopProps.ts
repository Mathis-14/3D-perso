import {
  BoxGeometry,
  CatmullRomCurve3,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  TubeGeometry,
  Vector3,
  type Material
} from 'three'
import type { SceneTier } from './detectSceneTier'
import { FLOOR_SURFACE_Y } from './stageConstants'

export interface WorkshopProps {
  group: Group
  dispose: () => void
}

const tmpMatrix = new Matrix4()
const tmpPosition = new Vector3()
const tmpScale = new Vector3(1, 1, 1)

const CRATE_GEOMETRY = new BoxGeometry(0.6, 0.5, 0.6)
const PAPER_GEOMETRY = new BoxGeometry(0.35, 0.02, 0.45)
const PROXY_BASE_GEOMETRY = new BoxGeometry(0.6, 0.5, 0.6)

const FULL_CRATE_LAYOUT: Array<{ x: number; z: number; scale: number; rotY: number }> = [
  { x: -3.2, z: 3.6, scale: 1.42, rotY: 0.4 },
  { x: 3.4, z: 3.7, scale: 1.4, rotY: -0.48 },
  { x: -6.2, z: 3.8, scale: 1.1, rotY: 0.8 },
  { x: 6.2, z: 3.8, scale: 0.85, rotY: -0.6 },
  { x: -3.2, z: 7.0, scale: 1.15, rotY: 1.1 },
  { x: 3.2, z: 7.0, scale: 0.9, rotY: -1.0 },
  { x: -5.8, z: 6.4, scale: 0.8, rotY: 0.15 },
  { x: 5.8, z: 6.4, scale: 1.05, rotY: -0.2 },
  { x: -3.8, z: 3.9, scale: 1.41, rotY: 0.62 },
  { x: 3.6, z: 3.8, scale: 1.42, rotY: -0.35 },
  { x: -4.0, z: 4.1, scale: 1.3, rotY: 0.55 },
  { x: 4.0, z: 4.0, scale: 1.32, rotY: -0.45 }
]

const LITE_CRATE_LAYOUT: Array<{ x: number; z: number; scale: number; rotY: number }> = [
  { x: -3.4, z: 4.4, scale: 1.18, rotY: 0.25 },
  { x: 3.4, z: 4.6, scale: 1.15, rotY: -0.35 },
  { x: -3.8, z: 4.8, scale: 1.17, rotY: 0.6 },
  { x: 3.2, z: 4.5, scale: 1.15, rotY: -0.5 }
]

const FULL_PROXY_LAYOUT: Array<{
  x: number
  z: number
  sx: number
  sy: number
  sz: number
  rotY: number
  yOffset: number
}> = [
  { x: -4.4, z: 1.4, sx: 1.55, sy: 1.35, sz: 1.15, rotY: 0.22, yOffset: 0.02 },
  { x: -3.2, z: 1.8, sx: 1.35, sy: 1.15, sz: 1.05, rotY: 0.55, yOffset: -0.02 },
  { x: 4.4, z: 1.4, sx: 1.55, sy: 1.35, sz: 1.15, rotY: -0.22, yOffset: 0.02 },
  { x: 3.2, z: 1.8, sx: 1.35, sy: 1.15, sz: 1.05, rotY: -0.55, yOffset: -0.02 },
  { x: -3.8, z: 2.2, sx: 1.25, sy: 1.0, sz: 0.95, rotY: 0.35, yOffset: 0.01 },
  { x: 3.8, z: 2.2, sx: 1.25, sy: 1.0, sz: 0.95, rotY: -0.35, yOffset: 0.01 }
]

const LITE_PROXY_LAYOUT: Array<{ x: number; z: number; scale: number; rotY: number }> = [
  { x: -3.8, z: 4.2, scale: 1.25, rotY: 0.15 },
  { x: 3.8, z: 4.2, scale: 1.25, rotY: -0.15 }
]

const PAPER_CRATE_INDICES = [0, 8, 10] as const

function createCrateMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#5a4838',
    roughness: 0.88,
    metalness: 0.02,
    emissive: '#1a1410',
    emissiveIntensity: 0.08,
    envMapIntensity: 0.42
  })
}

function createProxyCrateMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#8a7058',
    roughness: 0.92,
    metalness: 0.02,
    flatShading: true,
    emissive: '#2a2218',
    emissiveIntensity: 0.14,
    envMapIntensity: 0.46
  })
}

function createPaperMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#e8e4dc',
    emissive: '#e8e4dc',
    emissiveIntensity: 0.04,
    roughness: 0.92,
    metalness: 0,
    envMapIntensity: 0.34
  })
}

function createRopeMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#4a3c2e',
    roughness: 0.95,
    metalness: 0
  })
}

function addProxyCrates(
  group: Group,
  tier: SceneTier,
  proxyMaterial: MeshStandardMaterial,
  geometries: Set<{ dispose: () => void }>,
  materials: Set<Material>
): void {
  materials.add(proxyMaterial)
  const crateHeight = 0.5

  if (tier === 'full') {
    for (const proxy of FULL_PROXY_LAYOUT) {
      const proxyGeometry = PROXY_BASE_GEOMETRY.clone()
      const proxyCrate = new Mesh(proxyGeometry, proxyMaterial)
      const centerY =
        FLOOR_SURFACE_Y + proxy.yOffset + (crateHeight * proxy.sy) / 2
      proxyCrate.position.set(proxy.x, centerY, proxy.z)
      proxyCrate.rotation.set(0, proxy.rotY, 0)
      proxyCrate.scale.set(proxy.sx, proxy.sy, proxy.sz)
      proxyCrate.renderOrder = 2
      geometries.add(proxyGeometry)
      group.add(proxyCrate)
    }
    return
  }

  for (const proxy of LITE_PROXY_LAYOUT) {
    const proxyGeometry = PROXY_BASE_GEOMETRY.clone()
    const proxyCrate = new Mesh(proxyGeometry, proxyMaterial)
    const centerY = FLOOR_SURFACE_Y + (crateHeight * proxy.scale * 0.95) / 2
    proxyCrate.position.set(proxy.x, centerY, proxy.z)
    proxyCrate.rotation.set(0, proxy.rotY, 0)
    proxyCrate.scale.setScalar(proxy.scale)
    geometries.add(proxyGeometry)
    group.add(proxyCrate)
  }
}

export function createWorkshopProps(tier: SceneTier): WorkshopProps {
  const group = new Group()
  const geometries = new Set<{ dispose: () => void }>()
  const materials = new Set<Material>()

  const layout = tier === 'full' ? FULL_CRATE_LAYOUT : LITE_CRATE_LAYOUT
  const crateMaterial = createCrateMaterial()
  const crateHeight = 0.5
  const crates = new InstancedMesh(CRATE_GEOMETRY, crateMaterial, layout.length)
  materials.add(crateMaterial)

  layout.forEach((crate, index) => {
    tmpScale.set(crate.scale, crate.scale * 0.95, crate.scale)
    tmpPosition.set(crate.x, FLOOR_SURFACE_Y + (crateHeight * tmpScale.y) / 2, crate.z)
    tmpMatrix.identity()
    tmpMatrix.makeRotationY(crate.rotY)
    tmpMatrix.scale(tmpScale)
    tmpMatrix.setPosition(tmpPosition)
    crates.setMatrixAt(index, tmpMatrix)
  })
  crates.instanceMatrix.needsUpdate = true
  group.add(crates)

  const proxyMaterial = createProxyCrateMaterial()
  addProxyCrates(group, tier, proxyMaterial, geometries, materials)

  if (tier === 'full') {
    const paperMaterial = createPaperMaterial()
    const papers = new InstancedMesh(PAPER_GEOMETRY, paperMaterial, PAPER_CRATE_INDICES.length)
    materials.add(paperMaterial)
    papers.renderOrder = 1

    PAPER_CRATE_INDICES.forEach((crateIndex, paperIndex) => {
      const crate = layout[crateIndex]!
      const paperY =
        FLOOR_SURFACE_Y + crateHeight * crate.scale * 0.95 + 0.02
      tmpMatrix.makeTranslation(crate.x, paperY, crate.z)
      papers.setMatrixAt(paperIndex, tmpMatrix)
    })
    papers.instanceMatrix.needsUpdate = true
    group.add(papers)

    const ropeMaterial = createRopeMaterial()
    const anchor = layout[6]!
    const ropeCurve = new CatmullRomCurve3([
      new Vector3(anchor.x - 0.15, FLOOR_SURFACE_Y + 0.55, anchor.z - 0.1),
      new Vector3(anchor.x + 0.05, FLOOR_SURFACE_Y + 0.35, anchor.z + 0.2),
      new Vector3(anchor.x + 0.25, FLOOR_SURFACE_Y + 0.2, anchor.z + 0.35),
      new Vector3(anchor.x + 0.4, FLOOR_SURFACE_Y + 0.08, anchor.z + 0.5)
    ])
    const ropeGeometry = new TubeGeometry(ropeCurve, 24, 0.025, 6, false)
    const rope = new Mesh(ropeGeometry, ropeMaterial)
    geometries.add(ropeGeometry)
    materials.add(ropeMaterial)
    group.add(rope)
  }

  const dispose = () => {
    for (const geometry of geometries) geometry.dispose()
    for (const material of materials) material.dispose()
  }

  return { group, dispose }
}
