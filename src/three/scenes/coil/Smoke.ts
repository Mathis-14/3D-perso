import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Group,
  NormalBlending,
  Points,
  ShaderMaterial,
  Vector3
} from 'three'

export interface SmokeColumn {
  group: Group
  fire: (origin: Vector3, time: number) => void
  reset: () => void
  tick: (time: number, dt: number) => void
  dispose: () => void
}

interface SmokeOptions {
  /** particle count; ~60 desktop, ~24 mobile */
  count?: number
}

function buildSpriteTexture(): CanvasTexture {
  const size = 64
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')!
  const cx = size / 2
  const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx)
  grad.addColorStop(0.0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.4, 'rgba(255,255,255,0.55)')
  grad.addColorStop(1.0, 'rgba(255,255,255,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  const tex = new CanvasTexture(c)
  tex.needsUpdate = true
  return tex
}

export function createSmokeColumn(opts: SmokeOptions = {}): SmokeColumn {
  const count = opts.count ?? 60
  const group = new Group()

  const positions = new Float32Array(count * 3)
  const velocities = new Float32Array(count * 3)
  const seeds = new Float32Array(count)
  const lives = new Float32Array(count)
  const lifetimes = new Float32Array(count)

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('aLife', new BufferAttribute(lives, 1))
  geometry.setAttribute('aSeed', new BufferAttribute(seeds, 1))

  const sprite = buildSpriteTexture()

  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
    uniforms: {
      uMap: { value: sprite },
      uSize: { value: 1.6 }
    },
    vertexShader: /* glsl */ `
      attribute float aLife;
      attribute float aSeed;
      varying float vLife;
      varying float vSeed;
      uniform float uSize;
      void main() {
        vLife = aLife;
        vSeed = aSeed;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        // smoke puffs grow as they age: size scales with (1 - life)
        float age = 1.0 - aLife;
        float scale = mix(0.25, 1.0, age);
        gl_PointSize = uSize * 220.0 * scale / -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      varying float vLife;
      varying float vSeed;
      void main() {
        vec4 tex = texture2D(uMap, gl_PointCoord);
        // darker as it cools (life going 1 → 0)
        float warm = smoothstep(0.0, 0.6, vLife);
        vec3 col = mix(vec3(0.10, 0.09, 0.085), vec3(0.30, 0.27, 0.25), warm);
        // parabolic alpha so it fades in and out smoothly
        float t = vLife;
        float env = 4.0 * t * (1.0 - t);
        float a = tex.a * env * 0.62;
        if (a < 0.01) discard;
        gl_FragColor = vec4(col, a);
      }
    `
  })

  const points = new Points(geometry, material)
  points.frustumCulled = false
  points.visible = false
  group.add(points)

  let active = false

  const fire: SmokeColumn['fire'] = (origin) => {
    for (let i = 0; i < count; i += 1) {
      const i3 = i * 3
      // small radial jitter around origin
      const a = Math.random() * Math.PI * 2
      const r = Math.random() * 0.35
      positions[i3] = origin.x + Math.cos(a) * r
      positions[i3 + 1] = origin.y + (Math.random() - 0.3) * 0.4
      positions[i3 + 2] = origin.z + Math.sin(a) * r
      // mostly upward with light horizontal drift
      velocities[i3] = (Math.random() - 0.5) * 0.6
      velocities[i3 + 1] = 1.4 + Math.random() * 0.9
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.6
      lifetimes[i] = 2.8 + Math.random() * 1.6
      lives[i] = 1.0
      seeds[i] = Math.random() * 100
    }
    ;(geometry.attributes.position as BufferAttribute).needsUpdate = true
    ;(geometry.attributes.aLife as BufferAttribute).needsUpdate = true
    ;(geometry.attributes.aSeed as BufferAttribute).needsUpdate = true
    points.visible = true
    active = true
  }

  const reset: SmokeColumn['reset'] = () => {
    active = false
    points.visible = false
    for (let i = 0; i < count; i += 1) lives[i] = 0
  }

  const tick: SmokeColumn['tick'] = (time, dt) => {
    if (!active) return
    let anyAlive = false
    for (let i = 0; i < count; i += 1) {
      if ((lives[i] ?? 0) <= 0) continue
      const i3 = i * 3
      // curl-like wobble: cheap 2D rotation of horizontal velocity by a noise-ish phase
      const phase = time * 0.7 + (seeds[i] ?? 0)
      const wobbleX = Math.sin(phase * 1.3) * 0.6
      const wobbleZ = Math.cos(phase * 1.1) * 0.6
      // slight buoyancy: pull velocity y toward target +1.4
      velocities[i3 + 1] = velocities[i3 + 1]! + (1.4 - velocities[i3 + 1]!) * dt * 0.6
      positions[i3] = positions[i3]! + (velocities[i3]! + wobbleX) * dt
      positions[i3 + 1] = positions[i3 + 1]! + velocities[i3 + 1]! * dt
      positions[i3 + 2] = positions[i3 + 2]! + (velocities[i3 + 2]! + wobbleZ) * dt
      lives[i] = Math.max(0, lives[i]! - dt / lifetimes[i]!)
      if (lives[i]! > 0) anyAlive = true
    }
    ;(geometry.attributes.position as BufferAttribute).needsUpdate = true
    ;(geometry.attributes.aLife as BufferAttribute).needsUpdate = true
    if (!anyAlive) {
      points.visible = false
      active = false
    }
  }

  const dispose: SmokeColumn['dispose'] = () => {
    geometry.dispose()
    material.dispose()
    sprite.dispose()
  }

  return { group, fire, reset, tick, dispose }
}
