import { BoxGeometry, type BufferGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const SLAT_THICK = 0.038
const SLAT_GAP = 0.11
const SLAT_PROTRUDE = 0.048
const BACKING_THICK = 0.016

function jitterSlatUvs(geom: BoxGeometry, uOff: number, vOff: number, scale = 0.38): void {
  const uv = geom.attributes.uv
  if (!uv) return
  for (let i = 0; i < uv.count; i += 1) {
    uv.setXY(i, uv.getX(i) * scale + uOff, uv.getY(i) * scale + vOff)
  }
  uv.needsUpdate = true
}

function addBox(
  parts: BoxGeometry[],
  width: number,
  height: number,
  depth: number,
  x: number,
  y: number,
  z: number,
  uvSeed = 0
): void {
  const geom = new BoxGeometry(width, height, depth)
  const uOff = (uvSeed * 0.173) % 0.62
  const vOff = (uvSeed * 0.241) % 0.58
  jitterSlatUvs(geom, uOff, vOff)
  geom.translate(x, y, z)
  parts.push(geom)
}

function buildWoodSlats(width: number, height: number, depth: number): {
  wood: BoxGeometry[]
  interior: BoxGeometry[]
} {
  const wood: BoxGeometry[] = []
  const interior: BoxGeometry[] = []
  const slatCount = Math.min(6, Math.max(4, Math.floor((width - SLAT_THICK) / (SLAT_THICK + SLAT_GAP))))
  let uvSeed = 0

  /** Vertical planks on ±Z faces (camera-facing at idle). */
  const addZFaceSlats = (faceSign: 1 | -1) => {
    const spacing = width / slatCount
    const halfZ = depth / 2
    const backingZ = faceSign * (halfZ - BACKING_THICK * 0.7)
    const slatZ = faceSign * (halfZ + SLAT_PROTRUDE * 0.45)

    addBox(interior, width * 0.96, height * 0.9, BACKING_THICK, 0, 0, backingZ, uvSeed++)

    for (let i = 0; i < slatCount; i += 1) {
      const centerX = (i + 0.5) * spacing - width / 2
      const thick = SLAT_THICK * (0.86 + (i % 3) * 0.1)
      const jitter = (i % 2 === 0 ? 1 : -1) * 0.008
      addBox(wood, thick, height * 0.88, SLAT_PROTRUDE, centerX + jitter, 0, slatZ, uvSeed++)
    }
  }

  /** Vertical planks on ±X faces (side views). */
  const addXFaceSlats = (faceSign: 1 | -1) => {
    const spacing = depth / slatCount
    const halfX = width / 2
    const backingX = faceSign * (halfX - BACKING_THICK * 0.7)
    const slatX = faceSign * (halfX + SLAT_PROTRUDE * 0.45)

    addBox(interior, BACKING_THICK, height * 0.9, depth * 0.96, backingX, 0, 0, uvSeed++)

    for (let i = 0; i < slatCount; i += 1) {
      const centerZ = (i + 0.5) * spacing - depth / 2
      const thick = SLAT_THICK * (0.84 + (i % 2) * 0.12)
      addBox(wood, SLAT_PROTRUDE, height * 0.88, thick, slatX, 0, centerZ, uvSeed++)
    }
  }

  addZFaceSlats(1)
  addZFaceSlats(-1)
  addXFaceSlats(1)
  addXFaceSlats(-1)

  const postW = SLAT_THICK * 2.4
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBox(
        wood,
        postW,
        height * 0.96,
        postW,
        sx * (width / 2 - postW / 2),
        0,
        sz * (depth / 2 - postW / 2),
        uvSeed++
      )
    }
  }

  addBox(wood, width * 1.05, SLAT_THICK * 1.25, depth * 1.05, 0, height / 2 - SLAT_THICK * 0.5, 0, uvSeed++)
  addBox(wood, width * 1.05, SLAT_THICK * 1.25, depth * 1.05, 0, -height / 2 + SLAT_THICK * 0.5, 0, uvSeed++)

  const capH = SLAT_THICK * 0.85
  for (const faceSign of [1, -1] as const) {
    const slatZ = faceSign * (depth / 2 + SLAT_PROTRUDE * 0.45)
    for (const yOff of [height * 0.38, -height * 0.38]) {
      addBox(wood, width * 0.92, capH, SLAT_PROTRUDE * 0.9, 0, yOff, slatZ, uvSeed++)
    }
  }

  return { wood, interior }
}

function buildIronBands(width: number, height: number, depth: number): BoxGeometry[] {
  const parts: BoxGeometry[] = []
  const bandH = SLAT_THICK * 1.75
  for (const yOff of [height / 3, 0, -height / 3]) {
    addBox(parts, width * 1.08, bandH, depth * 1.08, 0, yOff, 0, 0)
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        addBox(
          parts,
          SLAT_THICK * 0.9,
          SLAT_THICK * 0.9,
          SLAT_THICK * 0.9,
          sx * (width / 2 - SLAT_THICK * 0.5),
          yOff,
          sz * (depth / 2 - SLAT_THICK * 0.5),
          0
        )
      }
    }
  }
  return parts
}

export type CrateGeometryKind = 'hero' | 'depth'

export function buildMergedCrateGeometry(
  width: number,
  height: number,
  depth: number,
  kind: CrateGeometryKind
): BufferGeometry {
  const { wood, interior } = buildWoodSlats(width, height, depth)
  const ironParts = kind === 'hero' ? buildIronBands(width, height, depth) : []

  const woodMerged = mergeGeometries(wood, false)!
  for (const g of wood) g.dispose()

  const groups: BufferGeometry[] = [woodMerged]

  if (kind === 'hero' && interior.length > 0) {
    const interiorMerged = mergeGeometries(interior, false)!
    for (const g of interior) g.dispose()
    groups.push(interiorMerged)
  }

  if (ironParts.length > 0) {
    const ironMerged = mergeGeometries(ironParts, false)!
    for (const g of ironParts) g.dispose()
    groups.push(ironMerged)
  }

  if (groups.length === 1) {
    return woodMerged
  }

  const geometry = mergeGeometries(groups, true)!
  for (const g of groups) g.dispose()
  return geometry
}

export function buildDepthCrateGeometry(): BufferGeometry {
  return buildMergedCrateGeometry(0.6, 0.475, 0.6, 'depth')
}

export function buildHeroCrateGeometry(
  width: number,
  height: number,
  depth: number
): BufferGeometry {
  return buildMergedCrateGeometry(width, height, depth, 'hero')
}
