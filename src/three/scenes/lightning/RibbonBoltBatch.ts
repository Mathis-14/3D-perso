import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  MathUtils,
  Mesh,
  ShaderMaterial,
  Vector3
} from 'three'
import { generatePolyline } from './boltPath'
import { ribbonFragmentShader, ribbonVertexShader } from './ribbonShaders'

// One mesh / one draw call for N bolt slots. Each slot has a fixed layout
// (1 trunk + branchCount branch polylines, every point duplicated for the
// two ribbon sides), so index and side buffers are static and shape changes
// can crossfade vertex-by-vertex on the GPU.

export interface RibbonBoltSettings {
  trunkDisplacement: number
  branchCount: number
  branchLength: number
}

export interface RibbonBatchOptions {
  slots: number
  /** Trunk polyline points, must be 2^k + 1 (e.g. 65). */
  trunkPoints: number
  /** Branch slots per bolt — settings.branchCount is clamped to this. */
  branchCount: number
  /** Branch polyline points, must be 2^m + 1 (e.g. 17). */
  branchPoints: number
  /** World-unit half-width of the trunk at its source. */
  baseWidth: number
  glowColor: Color
  coreColor?: Color
  coreBoost?: number
}

const FAR_PAST = -1e9

const branchDir = new Vector3()
const branchEnd = new Vector3()
const branchStart = new Vector3()

export class RibbonBoltBatch {
  readonly mesh: Mesh

  private readonly material: ShaderMaterial
  private readonly geometry: BufferGeometry
  private readonly position: BufferAttribute
  private readonly prev: BufferAttribute
  private readonly tangent: BufferAttribute
  private readonly shape: BufferAttribute
  private readonly timing: BufferAttribute
  private readonly jitter: BufferAttribute

  private readonly slots: number
  private readonly trunkPoints: number
  private readonly branchCount: number
  private readonly branchPoints: number
  private readonly baseWidth: number
  private readonly slotVerts: number
  private readonly trunkScratch: Float32Array
  private readonly branchScratch: Float32Array

  constructor(opts: RibbonBatchOptions) {
    this.slots = opts.slots
    this.trunkPoints = opts.trunkPoints
    this.branchCount = opts.branchCount
    this.branchPoints = opts.branchPoints
    this.baseWidth = opts.baseWidth
    this.slotVerts = 2 * (opts.trunkPoints + opts.branchCount * opts.branchPoints)
    this.trunkScratch = new Float32Array(opts.trunkPoints * 3)
    this.branchScratch = new Float32Array(opts.branchPoints * 3)

    const totalVerts = this.slots * this.slotVerts
    this.position = new BufferAttribute(new Float32Array(totalVerts * 3), 3)
    this.prev = new BufferAttribute(new Float32Array(totalVerts * 3), 3)
    this.tangent = new BufferAttribute(new Float32Array(totalVerts * 3), 3)
    this.shape = new BufferAttribute(new Float32Array(totalVerts * 3), 3)
    this.timing = new BufferAttribute(new Float32Array(totalVerts * 4), 4)
    this.jitter = new BufferAttribute(new Float32Array(totalVerts), 1)

    const side = new Float32Array(totalVerts)
    for (let i = 0; i < totalVerts; i += 2) {
      side[i] = -1
      side[i + 1] = 1
    }

    // static index buffer: a quad (2 tris) per polyline segment
    const polylines: number[] = [this.trunkPoints]
    for (let b = 0; b < this.branchCount; b += 1) polylines.push(this.branchPoints)
    const indicesPerSlot = polylines.reduce((acc, p) => acc + (p - 1) * 6, 0)
    const IndexArray = totalVerts > 65535 ? Uint32Array : Uint16Array
    const indices = new IndexArray(this.slots * indicesPerSlot)
    let w = 0
    for (let s = 0; s < this.slots; s += 1) {
      let base = s * this.slotVerts
      for (const points of polylines) {
        for (let i = 0; i < points - 1; i += 1) {
          const v = base + i * 2
          indices[w++] = v
          indices[w++] = v + 1
          indices[w++] = v + 2
          indices[w++] = v + 1
          indices[w++] = v + 3
          indices[w++] = v + 2
        }
        base += points * 2
      }
    }

    this.geometry = new BufferGeometry()
    this.geometry.setAttribute('position', this.position)
    this.geometry.setAttribute('aPrev', this.prev)
    this.geometry.setAttribute('aTangent', this.tangent)
    this.geometry.setAttribute('aSide', new BufferAttribute(side, 1))
    this.geometry.setAttribute('aShape', this.shape)
    this.geometry.setAttribute('aTiming', this.timing)
    this.geometry.setAttribute('aJitter', this.jitter)
    this.geometry.setIndex(new BufferAttribute(indices, 1))

    this.material = new ShaderMaterial({
      vertexShader: ribbonVertexShader,
      fragmentShader: ribbonFragmentShader,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uWidthScale: { value: 1 },
        uJitterBlend: { value: 0.06 },
        uGlobalIntensity: { value: 1 },
        uCoreColor: { value: (opts.coreColor ?? new Color('#ffffff')).clone() },
        uGlowColor: { value: opts.glowColor.clone() },
        uCoreBoost: { value: opts.coreBoost ?? 4.0 }
      }
    })

    this.mesh = new Mesh(this.geometry, this.material)
    this.mesh.frustumCulled = false
    // additive bolts must draw after every normal-blended transparent (coil,
    // dark shards/debris) — depth-sort ties at the origin are otherwise
    // unpredictable and a dark quad drawn late paints over the storm
    this.mesh.renderOrder = 10

    for (let s = 0; s < this.slots; s += 1) this.clearSlot(s)
  }

  get slotCount(): number {
    return this.slots
  }

  setTime(time: number): void {
    this.material.uniforms.uTime!.value = time
  }

  setGlobalIntensity(value: number): void {
    this.material.uniforms.uGlobalIntensity!.value = value
  }

  setWidthScale(value: number): void {
    this.material.uniforms.uWidthScale!.value = value
  }

  setJitterBlend(seconds: number): void {
    this.material.uniforms.uJitterBlend!.value = seconds
  }

  setGlowColor(color: Color): void {
    ;(this.material.uniforms.uGlowColor!.value as Color).copy(color)
  }

  setCoreColor(color: Color): void {
    ;(this.material.uniforms.uCoreColor!.value as Color).copy(color)
  }

  /** Fresh bolt: new shape with no crossfade, GPU envelope starts at birth. */
  spawnSlot(
    slot: number,
    source: Vector3,
    dest: Vector3,
    settings: RibbonBoltSettings,
    birth: number,
    life: number,
    peak: number,
    strength: number
  ): void {
    this.writeSlotGeometry(slot, source, dest, settings, strength)
    // rebirth must not lerp from an unrelated previous location
    const start = slot * this.slotVerts * 3
    const end = start + this.slotVerts * 3
    ;(this.prev.array as Float32Array).set(
      (this.position.array as Float32Array).subarray(start, end),
      start
    )
    const seed = Math.random() * 1024
    const tArr = this.timing.array as Float32Array
    const jArr = this.jitter.array as Float32Array
    const v0 = slot * this.slotVerts
    for (let v = v0; v < v0 + this.slotVerts; v += 1) {
      tArr[v * 4] = birth
      tArr[v * 4 + 1] = life
      tArr[v * 4 + 2] = peak
      tArr[v * 4 + 3] = seed
      jArr[v] = FAR_PAST
    }
    this.markSlotDirty(slot, true)
  }

  /** Same bolt, new shape: crossfades from the current shape over uJitterBlend. */
  rejitterSlot(
    slot: number,
    source: Vector3,
    dest: Vector3,
    settings: RibbonBoltSettings,
    time: number,
    strength: number
  ): void {
    const start = slot * this.slotVerts * 3
    const end = start + this.slotVerts * 3
    ;(this.prev.array as Float32Array).set(
      (this.position.array as Float32Array).subarray(start, end),
      start
    )
    this.writeSlotGeometry(slot, source, dest, settings, strength)
    const jArr = this.jitter.array as Float32Array
    const v0 = slot * this.slotVerts
    for (let v = v0; v < v0 + this.slotVerts; v += 1) jArr[v] = time
    this.markSlotDirty(slot, false)
  }

  clearSlot(slot: number): void {
    const tArr = this.timing.array as Float32Array
    const v0 = slot * this.slotVerts
    for (let v = v0; v < v0 + this.slotVerts; v += 1) {
      tArr[v * 4] = FAR_PAST
      tArr[v * 4 + 1] = 1
      tArr[v * 4 + 2] = 0
      tArr[v * 4 + 3] = 0
    }
    this.timing.needsUpdate = true
  }

  dispose(): void {
    this.geometry.dispose()
    this.material.dispose()
  }

  private markSlotDirty(_slot: number, includeTiming: boolean): void {
    // Full-buffer uploads: partial addUpdateRange uploads corrupt vertex data
    // on ANGLE/Metal during heavy slot churn (random garbage triangles →
    // full-frame blackouts through bloom). Buffers are small (≤3MB); the
    // full re-upload is the safe path.
    this.position.needsUpdate = true
    this.prev.needsUpdate = true
    this.tangent.needsUpdate = true
    this.shape.needsUpdate = true
    this.jitter.needsUpdate = true
    if (includeTiming) {
      this.timing.needsUpdate = true
    }
  }

  private writeSlotGeometry(
    slot: number,
    source: Vector3,
    dest: Vector3,
    settings: RibbonBoltSettings,
    strength: number
  ): void {
    let vert = slot * this.slotVerts

    // trunk: thick at the source, tapering toward the strike point
    generatePolyline(this.trunkScratch, this.trunkPoints, source, dest, settings.trunkDisplacement)
    vert = this.writePolyline(
      vert,
      this.trunkScratch,
      this.trunkPoints,
      this.baseWidth * (0.7 + 0.5 * strength),
      0.4,
      strength
    )

    const active = Math.min(settings.branchCount, this.branchCount)
    for (let b = 0; b < this.branchCount; b += 1) {
      if (b >= active) {
        vert = this.writeCollapsedPolyline(vert, this.branchPoints)
        continue
      }
      const branchEnergy = 1 - b / Math.max(1, active)
      // attach somewhere on the interior of the trunk
      const attachIdx = Math.round(MathUtils.lerp(0.15, 0.85, Math.random()) * (this.trunkPoints - 1))
      const i3 = attachIdx * 3
      branchStart.set(this.trunkScratch[i3]!, this.trunkScratch[i3 + 1]!, this.trunkScratch[i3 + 2]!)
      const n3 = Math.min(attachIdx + 1, this.trunkPoints - 1) * 3
      const p3 = Math.max(attachIdx - 1, 0) * 3
      branchDir
        .set(
          this.trunkScratch[n3]! - this.trunkScratch[p3]!,
          this.trunkScratch[n3 + 1]! - this.trunkScratch[p3 + 1]!,
          this.trunkScratch[n3 + 2]! - this.trunkScratch[p3 + 2]!
        )
        .normalize()
      // branches lose energy as they fork: shorter, more deflected twigs
      branchDir
        .set(
          branchDir.x + (Math.random() - 0.5) * MathUtils.lerp(0.7, 1.6, branchEnergy),
          branchDir.y + (Math.random() - 0.5) * MathUtils.lerp(0.35, 0.8, branchEnergy),
          branchDir.z + (Math.random() - 0.5) * MathUtils.lerp(0.7, 1.6, branchEnergy)
        )
        .normalize()
      branchEnd
        .copy(branchStart)
        .addScaledVector(
          branchDir,
          settings.branchLength * branchEnergy * (0.45 + Math.random() * 0.55)
        )
      generatePolyline(
        this.branchScratch,
        this.branchPoints,
        branchStart,
        branchEnd,
        settings.trunkDisplacement * 0.5 * branchEnergy
      )
      const along = attachIdx / (this.trunkPoints - 1)
      const branchWidth =
        this.baseWidth * (0.7 + 0.5 * strength) * (1 - 0.4 * along) * 0.5 * branchEnergy
      vert = this.writePolyline(
        vert,
        this.branchScratch,
        this.branchPoints,
        branchWidth,
        0.85,
        strength * (0.4 + 0.5 * branchEnergy)
      )
    }
  }

  /** Writes one polyline (two verts per point) and returns the next vertex index. */
  private writePolyline(
    vert: number,
    points: Float32Array,
    pointCount: number,
    width: number,
    taper: number,
    strength: number
  ): number {
    const pos = this.position.array as Float32Array
    const tan = this.tangent.array as Float32Array
    const shp = this.shape.array as Float32Array
    const last = pointCount - 1
    for (let i = 0; i < pointCount; i += 1) {
      const i3 = i * 3
      const x = points[i3]!
      const y = points[i3 + 1]!
      const z = points[i3 + 2]!
      const n3 = Math.min(i + 1, last) * 3
      const p3 = Math.max(i - 1, 0) * 3
      let tx = points[n3]! - points[p3]!
      let ty = points[n3 + 1]! - points[p3 + 1]!
      let tz = points[n3 + 2]! - points[p3 + 2]!
      const tl = Math.hypot(tx, ty, tz) || 1
      tx /= tl
      ty /= tl
      tz /= tl
      const along = i / last
      const w = width * (1 - taper * along)
      for (let s = 0; s < 2; s += 1) {
        const v3 = (vert + s) * 3
        pos[v3] = x
        pos[v3 + 1] = y
        pos[v3 + 2] = z
        tan[v3] = tx
        tan[v3 + 1] = ty
        tan[v3 + 2] = tz
        shp[v3] = w
        shp[v3 + 1] = along
        shp[v3 + 2] = strength
      }
      vert += 2
    }
    return vert
  }

  private writeCollapsedPolyline(vert: number, pointCount: number): number {
    const shp = this.shape.array as Float32Array
    const tan = this.tangent.array as Float32Array
    for (let i = 0; i < pointCount; i += 1) {
      for (let s = 0; s < 2; s += 1) {
        const v3 = (vert + s) * 3
        // invisible but NOT degenerate: sub-pixel width, along=1 (tip fade 0),
        // strength 0 — zero-area triangles NaN their varyings on Metal
        shp[v3] = 5e-4
        shp[v3 + 1] = 1
        shp[v3 + 2] = 0
        tan[v3] = 0
        tan[v3 + 1] = 1
        tan[v3 + 2] = 0
      }
      vert += 2
    }
    return vert
  }
}
