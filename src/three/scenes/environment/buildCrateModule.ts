import { BoxGeometry, type BufferGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const SLAT_THICK = 0.035
const SLAT_GAP = 0.07

function addBox(
  parts: BoxGeometry[],
  width: number,
  height: number,
  depth: number,
  x: number,
  y: number,
  z: number
): void {
  const geom = new BoxGeometry(width, height, depth)
  geom.translate(x, y, z)
  parts.push(geom)
}

function buildWoodSlats(width: number, height: number, depth: number): BoxGeometry[] {
  const parts: BoxGeometry[] = []
  const slatCount = Math.max(5, Math.floor((width - SLAT_THICK) / (SLAT_THICK + SLAT_GAP)))

  const addFaceSlats = (axis: 'x' | 'z', span: number, fixed: number) => {
    const slatLen = axis === 'x' ? depth * 0.94 : width * 0.94
    for (let i = 0; i < slatCount; i += 1) {
      const t = (i + 0.5) / slatCount - 0.5
      const offset = t * span
      if (axis === 'x') {
        addBox(parts, slatLen, height * 0.9, SLAT_THICK, offset, 0, fixed)
      } else {
        addBox(parts, SLAT_THICK, height * 0.9, slatLen, fixed, 0, offset)
      }
    }
  }

  addFaceSlats('x', width, depth / 2 - SLAT_THICK / 2)
  addFaceSlats('x', width, -depth / 2 + SLAT_THICK / 2)
  addFaceSlats('z', depth, width / 2 - SLAT_THICK / 2)
  addFaceSlats('z', depth, -width / 2 + SLAT_THICK / 2)

  const postW = SLAT_THICK * 1.6
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBox(
        parts,
        postW,
        height * 0.92,
        postW,
        sx * (width / 2 - postW / 2),
        0,
        sz * (depth / 2 - postW / 2)
      )
    }
  }

  addBox(parts, width * 1.02, SLAT_THICK * 1.2, depth * 1.02, 0, height * 0.38, 0)
  addBox(parts, width * 1.02, SLAT_THICK * 1.2, depth * 1.02, 0, -height * 0.38, 0)

  return parts
}

function buildIronBands(width: number, height: number, depth: number): BoxGeometry[] {
  const parts: BoxGeometry[] = []
  const bandH = SLAT_THICK * 1.5
  for (const yOff of [height * 0.28, -height * 0.28]) {
    addBox(parts, width * 1.04, bandH, depth * 1.04, 0, yOff, 0)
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
  const woodParts = buildWoodSlats(width, height, depth)
  const ironParts = kind === 'hero' ? buildIronBands(width, height, depth) : []

  const woodMerged = mergeGeometries(woodParts, false)!
  for (const g of woodParts) g.dispose()

  if (ironParts.length === 0) {
    return woodMerged
  }

  const ironMerged = mergeGeometries(ironParts, false)!
  for (const g of ironParts) g.dispose()

  const geometry = mergeGeometries([woodMerged, ironMerged], true)!
  woodMerged.dispose()
  ironMerged.dispose()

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
