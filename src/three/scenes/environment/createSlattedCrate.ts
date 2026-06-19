import { BoxGeometry, Group, Mesh, MeshStandardMaterial } from 'three'

const SLAT_THICK = 0.04
const SLAT_GAP = 0.08

export function createSlattedCrate(
  width: number,
  height: number,
  depth: number,
  material: MeshStandardMaterial,
  bandMaterial?: MeshStandardMaterial
): { group: Group; dispose: () => void } {
  const group = new Group()
  const bandMat = bandMaterial ?? material
  const geometries: BoxGeometry[] = []
  const slatCount = Math.max(4, Math.floor((width - SLAT_THICK) / (SLAT_THICK + SLAT_GAP)))

  const addSlats = (axis: 'x' | 'z', span: number, fixed: number, rotY = 0) => {
    for (let i = 0; i < slatCount; i += 1) {
      const slatLen = axis === 'x' ? depth * 0.96 : width * 0.96
      const slatGeom = new BoxGeometry(
        axis === 'x' ? slatLen : SLAT_THICK,
        height * 0.92,
        axis === 'z' ? slatLen : SLAT_THICK
      )
      geometries.push(slatGeom)
      const t = (i + 0.5) / slatCount - 0.5
      const offset = t * span
      const slat = new Mesh(slatGeom, material)
      if (axis === 'x') {
        slat.position.set(offset, 0, fixed)
      } else {
        slat.position.set(fixed, 0, offset)
      }
      slat.rotation.y = rotY
      group.add(slat)
    }
  }

  addSlats('x', width, depth / 2 - SLAT_THICK / 2)
  addSlats('x', width, -depth / 2 + SLAT_THICK / 2)
  addSlats('z', depth, width / 2 - SLAT_THICK / 2, Math.PI / 2)
  addSlats('z', depth, -width / 2 + SLAT_THICK / 2, Math.PI / 2)

  const bandGeom = new BoxGeometry(width * 1.02, SLAT_THICK * 1.4, depth * 1.02)
  geometries.push(bandGeom)
  for (const yOff of [-height * 0.38, height * 0.38]) {
    const band = new Mesh(bandGeom, bandMat)
    band.position.y = yOff
    group.add(band)
  }

  const dispose = () => {
    for (const geometry of geometries) geometry.dispose()
  }

  return { group, dispose }
}
