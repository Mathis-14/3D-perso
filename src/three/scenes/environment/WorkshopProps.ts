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

const FULL_CRATE_LAYOUT: Array<{ x: number; z: number; scale: number; rotY: number }> = [
  { x: -3.4, z: 4.5, scale: 1.25, rotY: 0.3 },
  { x: 3.4, z: 4.5, scale: 1.2, rotY: -0.4 },
  { x: -6.2, z: 3.8, scale: 1.1, rotY: 0.8 },
  { x: 6.2, z: 3.8, scale: 0.85, rotY: -0.6 },
  { x: -3.2, z: 7.0, scale: 1.15, rotY: 1.1 },
  { x: 3.2, z: 7.0, scale: 0.9, rotY: -1.0 },
  { x: -5.8, z: 6.4, scale: 0.8, rotY: 0.15 },
  { x: 5.8, z: 6.4, scale: 1.05, rotY: -0.2 },
  { x: -3.8, z: 4.6, scale: 1.22, rotY: 0.5 },
  { x: 3.8, z: 4.6, scale: 1.28, rotY: -0.7 },
  { x: -4.2, z: 4.8, scale: 1.18, rotY: 0.35 },
  { x: 4.2, z: 4.8, scale: 1.22, rotY: -0.45 }
]

const LITE_CRATE_LAYOUT: Array<{ x: number; z: number; scale: number; rotY: number }> = [
  { x: -3.4, z: 4.4, scale: 1.18, rotY: 0.25 },
  { x: 3.4, z: 4.6, scale: 1.15, rotY: -0.35 },
  { x: -3.8, z: 4.8, scale: 1.17, rotY: 0.6 },
  { x: 3.2, z: 4.5, scale: 1.15, rotY: -0.5 }
]

function createCrateMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#5a4838',
    roughness: 0.88,
    metalness: 0.02,
    emissive: '#1a1410',
    emissiveIntensity: 0.08,
    envMapIntensity: 0.48
  })
}

function createPaperMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#e8e4dc',
    emissive: '#e8e4dc',
    emissiveIntensity: 0.04,
    roughness: 0.92,
    metalness: 0
  })
}

function createRopeMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#4a3c2e',
    roughness: 0.95,
    metalness: 0
  })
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

  if (tier === 'full') {
    const paperMaterial = createPaperMaterial()
    const paperCount = 6
    const papers = new InstancedMesh(PAPER_GEOMETRY, paperMaterial, paperCount)
    materials.add(paperMaterial)
    papers.renderOrder = 1

    for (let i = 0; i < paperCount; i += 1) {
      const crate = layout[i]!
      const paperY =
        FLOOR_SURFACE_Y + crateHeight * crate.scale * 0.95 + 0.02
      tmpMatrix.makeTranslation(crate.x, paperY, crate.z)
      papers.setMatrixAt(i, tmpMatrix)
    }
    papers.instanceMatrix.needsUpdate = true
    group.add(papers)

    const heroMeshes: Array<{ x: number; z: number; rotY: number; tiltX: number }> = [
      { x: -3.5, z: 4.4, rotY: 0.45, tiltX: 0.12 },
      { x: 3.6, z: 4.7, rotY: -0.55, tiltX: 0.28 }
    ]
    const heroScale = 1.15
    for (const hero of heroMeshes) {
      const heroGeometry = new BoxGeometry(0.6, 0.5, 0.6)
      const heroCrate = new Mesh(heroGeometry, crateMaterial)
      heroCrate.position.set(
        hero.x,
        FLOOR_SURFACE_Y + (crateHeight * heroScale * 0.95) / 2,
        hero.z
      )
      heroCrate.rotation.set(hero.tiltX, hero.rotY, 0)
      heroCrate.scale.setScalar(heroScale)
      geometries.add(heroGeometry)
      group.add(heroCrate)
    }

    const ropeMaterial = createRopeMaterial()
    const anchor = layout[0]!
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
