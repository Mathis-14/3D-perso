import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  Vector3
} from 'three'

export interface BoltSettings {
  trunkPasses: number
  trunkDisplacement: number
  branchCount: number
  branchLength: number
  branchPasses: number
}

const MAX_VERTICES = 1280
const positionsScratch: Vector3[] = []
const tempA = new Vector3()
const tempB = new Vector3()
const tempPerp = new Vector3()

export class Bolt {
  readonly mesh: LineSegments
  readonly material: LineBasicMaterial
  private readonly glowMesh: LineSegments
  private readonly glowMaterial: LineBasicMaterial
  private readonly geometry: BufferGeometry
  private readonly glowGeometry: BufferGeometry
  private readonly positions: Float32Array
  private readonly glowPositions: Float32Array

  birth = 0
  life = 0.7

  constructor(color: Color) {
    this.material = new LineBasicMaterial({
      color: color.clone(),
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      opacity: 0
    })
    this.glowMaterial = new LineBasicMaterial({
      color: color.clone(),
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      opacity: 0
    })

    this.positions = new Float32Array(MAX_VERTICES * 3)
    this.glowPositions = new Float32Array(MAX_VERTICES * 3)
    this.geometry = new BufferGeometry()
    this.glowGeometry = new BufferGeometry()
    this.geometry.setAttribute('position', new BufferAttribute(this.positions, 3))
    this.glowGeometry.setAttribute('position', new BufferAttribute(this.glowPositions, 3))
    this.geometry.setDrawRange(0, 0)
    this.glowGeometry.setDrawRange(0, 0)
    this.mesh = new LineSegments(this.geometry, this.material)
    this.glowMesh = new LineSegments(this.glowGeometry, this.glowMaterial)
    this.mesh.add(this.glowMesh)
    this.mesh.frustumCulled = false
    this.glowMesh.frustumCulled = false
  }

  regenerate(source: Vector3, dest: Vector3, settings: BoltSettings) {
    positionsScratch.length = 0
    const trunk = buildPath(source, dest, settings.trunkPasses, settings.trunkDisplacement)
    pushSegments(positionsScratch, trunk)

    if (settings.branchCount > 0 && trunk.length > 2) {
      const interior: number[] = []
      for (let i = 1; i < trunk.length - 1; i += 1) interior.push(i)
      shuffle(interior)
      const picks = Math.min(settings.branchCount, interior.length)

      for (let b = 0; b < picks; b += 1) {
        const branchEnergy = 1 - b / Math.max(1, picks)
        const startIdx = interior[b]!
        const start = trunk[startIdx]!
        const dir = tempA.copy(trunk[startIdx + 1]!).sub(trunk[startIdx - 1]!).normalize()
        // Branches lose energy as they fork: shorter, less displaced twigs read more natural.
        const off = tempB
          .set(
            dir.x + (Math.random() - 0.5) * MathUtils.lerp(0.7, 1.6, branchEnergy),
            dir.y + (Math.random() - 0.5) * MathUtils.lerp(0.35, 0.8, branchEnergy),
            dir.z + (Math.random() - 0.5) * MathUtils.lerp(0.7, 1.6, branchEnergy)
          )
          .normalize()
        const end = start
          .clone()
          .add(off.multiplyScalar(settings.branchLength * branchEnergy * (0.45 + Math.random() * 0.55)))
        const branch = buildPath(start, end, settings.branchPasses, settings.trunkDisplacement * 0.5 * branchEnergy)
        pushSegments(positionsScratch, branch)
      }
    }

    let write = 0
    for (let i = 0; i < positionsScratch.length && write < MAX_VERTICES; i += 1) {
      const v = positionsScratch[i]!
      this.positions[write * 3] = v.x
      this.positions[write * 3 + 1] = v.y
      this.positions[write * 3 + 2] = v.z
      // A slightly offset duplicate gives the lightning a hot trunk/glow read even
      // where WebGL line width is effectively fixed at one device pixel.
      const glowOffset = (write % 4) * 0.012
      this.glowPositions[write * 3] = v.x + glowOffset
      this.glowPositions[write * 3 + 1] = v.y - glowOffset * 0.5
      this.glowPositions[write * 3 + 2] = v.z
      write += 1
    }
    this.geometry.setDrawRange(0, write)
    this.glowGeometry.setDrawRange(0, write)
    this.geometry.attributes.position!.needsUpdate = true
    this.glowGeometry.attributes.position!.needsUpdate = true
  }

  setEnvelope(t: number, peakOpacity: number) {
    // bell envelope — bolt fades in and out across its life
    const env = Math.max(0, 4 * t * (1 - t))
    this.material.opacity = env * peakOpacity
    this.glowMaterial.opacity = env * peakOpacity * 0.42
  }

  setColor(color: Color) {
    this.material.color.copy(color)
    this.glowMaterial.color.copy(color)
  }

  dispose() {
    this.geometry.dispose()
    this.material.dispose()
    this.glowGeometry.dispose()
    this.glowMaterial.dispose()
  }
}

function buildPath(
  source: Vector3,
  dest: Vector3,
  passes: number,
  displacement: number
): Vector3[] {
  const path: Vector3[] = [source.clone(), dest.clone()]
  let amp = displacement
  for (let pass = 0; pass < passes; pass += 1) {
    const next: Vector3[] = [path[0]!]
    for (let i = 0; i < path.length - 1; i += 1) {
      const a = path[i]!
      const b = path[i + 1]!
      const mid = a.clone().lerp(b, 0.5)
      const segDir = tempA.copy(b).sub(a)
      perpendicularTo(segDir, tempPerp).multiplyScalar((Math.random() - 0.5) * amp)
      mid.add(tempPerp)
      next.push(mid, b.clone())
    }
    path.length = 0
    path.push(...next)
    amp *= 0.55
  }
  return path
}

function pushSegments(out: Vector3[], polyline: Vector3[]) {
  for (let i = 0; i < polyline.length - 1; i += 1) {
    out.push(polyline[i]!, polyline[i + 1]!)
  }
}

function perpendicularTo(v: Vector3, target: Vector3): Vector3 {
  const helper = Math.abs(v.x) < 0.9 ? tempB.set(1, 0, 0) : tempB.set(0, 1, 0)
  target.copy(helper).cross(v).normalize()
  return target
}

function shuffle<T>(arr: T[]) {
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = arr[i]!
    arr[i] = arr[j]!
    arr[j] = tmp
  }
}
