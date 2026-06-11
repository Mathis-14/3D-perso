import { Vector3 } from 'three'

// Midpoint-displacement polyline generator with FIXED topology (2^k + 1
// points), writing into a preallocated array — zero allocations per call.
// Fixed point counts let RibbonBoltBatch keep static index/side buffers and
// lerp old→new shapes vertex-by-vertex for temporal smoothing.

const segDir = new Vector3()
const perpA = new Vector3()
const perpB = new Vector3()
const helper = new Vector3()

/** pointCount must be 2^k + 1 (e.g. 17, 33, 65). */
export function generatePolyline(
  out: Float32Array,
  pointCount: number,
  source: Vector3,
  dest: Vector3,
  displacement: number
): void {
  const last = pointCount - 1
  out[0] = source.x
  out[1] = source.y
  out[2] = source.z
  out[last * 3] = dest.x
  out[last * 3 + 1] = dest.y
  out[last * 3 + 2] = dest.z

  let step = last
  let amp = displacement
  while (step > 1) {
    const half = step >> 1
    for (let i = 0; i + step <= last; i += step) {
      const i0 = i * 3
      const i1 = (i + step) * 3
      const im = (i + half) * 3
      const ax = out[i0]!
      const ay = out[i0 + 1]!
      const az = out[i0 + 2]!
      const bx = out[i1]!
      const by = out[i1 + 1]!
      const bz = out[i1 + 2]!
      segDir.set(bx - ax, by - ay, bz - az)
      const len = segDir.length() || 1
      if (Math.abs(segDir.x) < 0.9 * len) helper.set(1, 0, 0)
      else helper.set(0, 1, 0)
      perpA.copy(helper).cross(segDir)
      // degenerate segment guard — normalize(0) would write NaN positions,
      // which real GPUs rasterize as garbage black triangles
      if (perpA.lengthSq() < 1e-12) perpA.set(0, 0, 1)
      else perpA.normalize()
      perpB.copy(segDir).cross(perpA)
      if (perpB.lengthSq() < 1e-12) perpB.set(0, 1, 0)
      else perpB.normalize()
      // displace in both perpendicular axes so arcs wander in 3D, not a plane
      const r1 = (Math.random() - 0.5) * amp
      const r2 = (Math.random() - 0.5) * amp * 0.6
      out[im] = (ax + bx) * 0.5 + perpA.x * r1 + perpB.x * r2
      out[im + 1] = (ay + by) * 0.5 + perpA.y * r1 + perpB.y * r2
      out[im + 2] = (az + bz) * 0.5 + perpA.z * r1 + perpB.z * r2
    }
    step = half
    amp *= 0.55
  }
}
