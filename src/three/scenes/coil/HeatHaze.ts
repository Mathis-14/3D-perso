import {
  Color,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  SphereGeometry,
  Vector3
} from 'three'

// Refractive sphere swelling over the blast — uses transmission so it samples the
// framebuffer behind it. Most expensive feature in the explosion stack; gate
// behind a mobile/perf check.
export interface HeatHaze {
  group: Group
  fire: (origin: Vector3, time: number) => void
  reset: () => void
  tick: (time: number, dt: number) => void
  dispose: () => void
}

export function createHeatHaze(): HeatHaze {
  const group = new Group()

  const geom = new SphereGeometry(0.6, 32, 24)
  const mat = new MeshPhysicalMaterial({
    color: new Color('#fff4e2'),
    metalness: 0,
    roughness: 0.45,
    transmission: 1.0,
    thickness: 0.3,
    ior: 1.05,
    transparent: true,
    opacity: 1
  })
  const mesh = new Mesh(geom, mat)
  mesh.visible = false
  group.add(mesh)

  let active = false
  let fireTime = 0
  const DURATION = 1.2

  const fire: HeatHaze['fire'] = (origin, time) => {
    active = true
    fireTime = time
    mesh.position.copy(origin)
    mesh.scale.set(0.5, 0.5, 0.5)
    mat.transmission = 1.0
    mat.thickness = 0.3
    mat.opacity = 1
    mesh.visible = true
  }

  const reset: HeatHaze['reset'] = () => {
    active = false
    mesh.visible = false
  }

  const tick: HeatHaze['tick'] = (time) => {
    if (!active) return
    const elapsed = time - fireTime
    const t = Math.min(elapsed / DURATION, 1)
    // swell 0.5 → 4.0 over the duration; transmission relaxes toward 0 so the
    // refraction is strongest at peak and fades into nothing as the bubble dissipates
    const s = 0.5 + t * 3.5
    mesh.scale.set(s, s, s)
    mat.transmission = (1 - t) * 1.0
    mat.thickness = 0.3 + t * 0.4
    mat.opacity = Math.max(0, 1 - t)
    if (t >= 1) {
      mesh.visible = false
      active = false
    }
  }

  const dispose = () => {
    geom.dispose()
    mat.dispose()
  }

  return { group, fire, reset, tick, dispose }
}
