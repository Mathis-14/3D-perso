import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DepthTexture,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  Points,
  PointLight,
  RingGeometry,
  ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3
} from 'three'

const FLOOR_Y = -0.85
const SPARK_COUNT = 480
const EMBER_COUNT = 90
const SPARK_GRAVITY = 9.0
const EMBER_GRAVITY = 5.0

export interface DetonationVFX {
  group: Group
  fire: (origin: Vector3, time: number) => void
  reset: () => void
  tick: (time: number, dt: number) => void
  isActive: () => boolean
  shakeAmount: () => number
  setDepth: (depthTexture: DepthTexture | null, viewport: Vector2, near: number, far: number) => void
  dispose: () => void
}

interface SparkSystem {
  mesh: Points
  positions: Float32Array
  velocities: Float32Array
  lives: Float32Array
  lifetimes: Float32Array
  uniforms: {
    uOpacity: { value: number }
    uColorHot: { value: Color }
    uColorMid: { value: Color }
    uColorCool: { value: Color }
    uPuff: { value: number }
    uUseCurve: { value: number }
    uDepth: { value: DepthTexture | null }
    uViewport: { value: Vector2 }
    uCameraNear: { value: number }
    uCameraFar: { value: number }
    uSoftEnabled: { value: number }
  }
  count: number
  gravity: number
  baseSize: number
}

function createSparkSystem(
  count: number,
  baseSize: number,
  gravity: number,
  opts: { puff: boolean; curve: boolean }
): SparkSystem {
  const positions = new Float32Array(count * 3)
  const velocities = new Float32Array(count * 3)
  const lives = new Float32Array(count)
  const lifetimes = new Float32Array(count)
  const sizes = new Float32Array(count)

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('aLife', new BufferAttribute(lives, 1))
  geometry.setAttribute('aSize', new BufferAttribute(sizes, 1))

  const uniforms = {
    uOpacity: { value: 1.0 },
    // 5-stop curve evaluated against vLife (1 = newborn, 0 = dead):
    // 1.0 white  → 0.75 yellow → 0.5 orange → 0.25 red → 0.0 black
    uColorHot: { value: new Color('#fff5e8') },
    uColorMid: { value: new Color('#ffae3b') },
    uColorCool: { value: new Color('#ff3414') },
    uPuff: { value: opts.puff ? 1 : 0 },
    uUseCurve: { value: opts.curve ? 1 : 0 },
    uDepth: { value: null as DepthTexture | null },
    uViewport: { value: new Vector2(1, 1) },
    uCameraNear: { value: 0.1 },
    uCameraFar: { value: 200 },
    uSoftEnabled: { value: 0 }
  }

  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms,
    vertexShader: /* glsl */ `
      attribute float aLife;
      attribute float aSize;
      varying float vLife;
      varying float vViewZ;
      uniform float uPuff;
      void main() {
        vLife = aLife;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewZ = -mv.z;
        // puff envelope (parabola peaking mid-life). linear envelope otherwise.
        float linear = 0.4 + aLife * 0.6;
        float t = 1.0 - aLife;
        float puff = 4.0 * t * (1.0 - t);
        float env = mix(linear, puff, uPuff);
        gl_PointSize = aSize * (260.0 / -mv.z) * env;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      uniform vec3 uColorHot;
      uniform vec3 uColorMid;
      uniform vec3 uColorCool;
      uniform float uUseCurve;
      uniform sampler2D uDepth;
      uniform vec2 uViewport;
      uniform float uCameraNear;
      uniform float uCameraFar;
      uniform float uSoftEnabled;
      varying float vLife;
      varying float vViewZ;

      float linearizeDepth(float d) {
        // perspective depth -> view-space distance (positive)
        float z = d * 2.0 - 1.0;
        return (2.0 * uCameraNear * uCameraFar) / (uCameraFar + uCameraNear - z * (uCameraFar - uCameraNear));
      }

      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        float core = smoothstep(0.5, 0.0, d);

        vec3 col;
        if (uUseCurve > 0.5) {
          // 4-stop curve via two smoothstep mixes
          // 1.0..0.6 → hot→mid (yellow→orange)
          // 0.6..0.25 → mid→cool (orange→red)
          // 0.25..0.0 → cool→black
          float a = smoothstep(0.6, 1.0, vLife);
          float b = smoothstep(0.25, 0.6, vLife);
          col = mix(mix(vec3(0.0), uColorCool, smoothstep(0.0, 0.25, vLife)), uColorMid, b);
          col = mix(col, uColorHot, a);
        } else {
          col = mix(uColorCool, uColorHot, vLife);
        }

        float alpha = core * vLife * uOpacity;

        // soft particles: fade alpha as the particle approaches scene geometry behind it.
        if (uSoftEnabled > 0.5) {
          vec2 screenUV = gl_FragCoord.xy / uViewport;
          float depthSample = texture2D(uDepth, screenUV).r;
          float sceneZ = linearizeDepth(depthSample);
          float fadeBand = 0.35;
          float fade = smoothstep(0.0, fadeBand, sceneZ - vViewZ);
          alpha *= fade;
        }

        gl_FragColor = vec4(col * (0.4 + core * 1.6), alpha);
      }
    `
  })

  const mesh = new Points(geometry, material)
  mesh.frustumCulled = false
  mesh.visible = false

  for (let i = 0; i < count; i += 1) {
    sizes[i] = baseSize * (0.6 + Math.random() * 1.0)
  }

  return { mesh, positions, velocities, lives, lifetimes, uniforms, count, gravity, baseSize }
}

function fireSparks(
  s: SparkSystem,
  origin: Vector3,
  opts: {
    speedMin: number
    speedMax: number
    upwardBias: number
    lifetimeMin: number
    lifetimeMax: number
    spreadAngle: number
  }
) {
  for (let i = 0; i < s.count; i += 1) {
    const i3 = i * 3
    s.positions[i3] = origin.x
    s.positions[i3 + 1] = origin.y
    s.positions[i3 + 2] = origin.z
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(1 - Math.random() * (1 - Math.cos(opts.spreadAngle)))
    const sx = Math.sin(phi) * Math.cos(theta)
    const sy = Math.cos(phi)
    const sz = Math.sin(phi) * Math.sin(theta)
    const speed = opts.speedMin + Math.random() * (opts.speedMax - opts.speedMin)
    s.velocities[i3] = sx * speed
    s.velocities[i3 + 1] = sy * speed + opts.upwardBias
    s.velocities[i3 + 2] = sz * speed
    s.lifetimes[i] = opts.lifetimeMin + Math.random() * (opts.lifetimeMax - opts.lifetimeMin)
    s.lives[i] = 1.0
  }
  ;(s.mesh.geometry.attributes.position as BufferAttribute).needsUpdate = true
  ;(s.mesh.geometry.attributes.aLife as BufferAttribute).needsUpdate = true
  s.mesh.visible = true
  s.uniforms.uOpacity.value = 1.0
}

function tickSparks(s: SparkSystem, dt: number) {
  let anyAlive = false
  for (let i = 0; i < s.count; i += 1) {
    if ((s.lives[i] ?? 0) <= 0) continue
    const i3 = i * 3
    s.velocities[i3 + 1] = s.velocities[i3 + 1]! - s.gravity * dt
    s.positions[i3] = s.positions[i3]! + s.velocities[i3]! * dt
    s.positions[i3 + 1] = s.positions[i3 + 1]! + s.velocities[i3 + 1]! * dt
    s.positions[i3 + 2] = s.positions[i3 + 2]! + s.velocities[i3 + 2]! * dt
    s.lives[i] = Math.max(0, s.lives[i]! - dt / s.lifetimes[i]!)
    if (s.lives[i]! > 0) anyAlive = true
    if (s.positions[i3 + 1]! < FLOOR_Y - 0.5) {
      s.lives[i] = 0
    }
  }
  ;(s.mesh.geometry.attributes.position as BufferAttribute).needsUpdate = true
  ;(s.mesh.geometry.attributes.aLife as BufferAttribute).needsUpdate = true
  if (!anyAlive) s.mesh.visible = false
}

export function createDetonationVFX(): DetonationVFX {
  const group = new Group()

  const sparks = createSparkSystem(SPARK_COUNT, 0.06, SPARK_GRAVITY, { puff: false, curve: true })
  group.add(sparks.mesh)

  const embers = createSparkSystem(EMBER_COUNT, 0.05, EMBER_GRAVITY, { puff: true, curve: true })
  embers.uniforms.uColorHot.value.set('#ffd6a0')
  embers.uniforms.uColorMid.value.set('#ff8038')
  embers.uniforms.uColorCool.value.set('#7a1e08')
  group.add(embers.mesh)

  const shockGeom = new RingGeometry(0.05, 0.18, 96, 1)
  shockGeom.rotateX(-Math.PI / 2)
  const shockMat = new MeshBasicMaterial({
    color: new Color('#ffb070'),
    transparent: true,
    opacity: 0,
    blending: AdditiveBlending,
    depthWrite: false,
    side: DoubleSide
  })
  const shockwave = new Mesh(shockGeom, shockMat)
  shockwave.position.y = FLOOR_Y + 0.02
  shockwave.visible = false
  group.add(shockwave)

  const flashGeom = new SphereGeometry(0.4, 24, 16)
  const flashMat = new MeshBasicMaterial({
    color: new Color('#ffe7c2'),
    transparent: true,
    opacity: 0,
    blending: AdditiveBlending,
    depthWrite: false
  })
  const flash = new Mesh(flashGeom, flashMat)
  flash.visible = false
  group.add(flash)

  const flashCoreGeom = new SphereGeometry(0.18, 18, 12)
  const flashCoreMat = new MeshBasicMaterial({
    color: new Color('#ffffff'),
    transparent: true,
    opacity: 0,
    blending: AdditiveBlending,
    depthWrite: false
  })
  const flashCore = new Mesh(flashCoreGeom, flashCoreMat)
  flashCore.visible = false
  group.add(flashCore)

  // T1.C — dynamic warm point light at detonation center; decays ~0.6s.
  const blastLight = new PointLight(new Color('#ffb070'), 0, 12, 1.8)
  blastLight.visible = false
  group.add(blastLight)

  let active = false
  let fireTime = 0
  let _shakeAmount = 0

  const fire: DetonationVFX['fire'] = (origin, time) => {
    active = true
    fireTime = time

    fireSparks(sparks, origin, {
      speedMin: 8,
      speedMax: 22,
      upwardBias: 1.2,
      lifetimeMin: 0.7,
      lifetimeMax: 1.6,
      spreadAngle: Math.PI
    })

    fireSparks(embers, origin, {
      speedMin: 3,
      speedMax: 7,
      upwardBias: 2.0,
      lifetimeMin: 1.6,
      lifetimeMax: 2.8,
      spreadAngle: Math.PI * 0.65
    })

    shockwave.position.set(origin.x, FLOOR_Y + 0.02, origin.z)
    shockwave.scale.set(1, 1, 1)
    shockMat.opacity = 1.0
    shockwave.visible = true

    flash.position.copy(origin)
    flash.scale.set(0.4, 0.4, 0.4)
    flashMat.opacity = 1.4
    flash.visible = true

    flashCore.position.copy(origin)
    flashCore.scale.set(0.4, 0.4, 0.4)
    flashCoreMat.opacity = 2.0
    flashCore.visible = true

    blastLight.position.copy(origin)
    blastLight.intensity = 22
    blastLight.visible = true

    _shakeAmount = 1.0
  }

  const reset: DetonationVFX['reset'] = () => {
    active = false
    sparks.mesh.visible = false
    embers.mesh.visible = false
    shockwave.visible = false
    flash.visible = false
    flashCore.visible = false
    blastLight.visible = false
    blastLight.intensity = 0
    _shakeAmount = 0
    for (let i = 0; i < sparks.count; i += 1) sparks.lives[i] = 0
    for (let i = 0; i < embers.count; i += 1) embers.lives[i] = 0
  }

  const tick: DetonationVFX['tick'] = (time, dt) => {
    if (!active) return
    const elapsed = time - fireTime

    tickSparks(sparks, dt)
    tickSparks(embers, dt)

    if (shockwave.visible) {
      const t = Math.min(elapsed / 0.7, 1)
      const r = 1 + t * 38
      shockwave.scale.set(r, 1, r)
      shockMat.opacity = (1 - t) * 1.0
      if (t >= 1) shockwave.visible = false
    }

    if (flash.visible) {
      const t = Math.min(elapsed / 0.45, 1)
      const swell = 0.4 + t * 4.6
      flash.scale.set(swell, swell, swell)
      flashMat.opacity = Math.max(0, (1 - t) * 1.6)
      if (t >= 1) flash.visible = false
    }
    if (flashCore.visible) {
      const t = Math.min(elapsed / 0.18, 1)
      const swell = 0.4 + t * 1.8
      flashCore.scale.set(swell, swell, swell)
      flashCoreMat.opacity = Math.max(0, (1 - t) * 2.4)
      if (t >= 1) flashCore.visible = false
    }

    // blast light: exponential decay so the impulse reads as a flash, not a wash
    if (blastLight.visible) {
      const k = Math.exp(-elapsed * 5.5)
      blastLight.intensity = 22 * k
      if (k < 0.005) {
        blastLight.intensity = 0
        blastLight.visible = false
      }
    }

    _shakeAmount = Math.max(0, _shakeAmount - dt / 0.6)

    if (
      !sparks.mesh.visible &&
      !embers.mesh.visible &&
      !shockwave.visible &&
      !flash.visible &&
      !flashCore.visible &&
      !blastLight.visible &&
      _shakeAmount <= 0
    ) {
      active = false
    }
  }

  const setDepth: DetonationVFX['setDepth'] = (depthTexture, viewport, near, far) => {
    for (const sys of [sparks, embers]) {
      sys.uniforms.uDepth.value = depthTexture
      sys.uniforms.uViewport.value.copy(viewport)
      sys.uniforms.uCameraNear.value = near
      sys.uniforms.uCameraFar.value = far
      sys.uniforms.uSoftEnabled.value = depthTexture ? 1 : 0
    }
  }

  const dispose: DetonationVFX['dispose'] = () => {
    sparks.mesh.geometry.dispose()
    ;(sparks.mesh.material as ShaderMaterial).dispose()
    embers.mesh.geometry.dispose()
    ;(embers.mesh.material as ShaderMaterial).dispose()
    shockGeom.dispose()
    shockMat.dispose()
    flashGeom.dispose()
    flashMat.dispose()
    flashCoreGeom.dispose()
    flashCoreMat.dispose()
  }

  return {
    group,
    fire,
    reset,
    tick,
    isActive: () => active,
    shakeAmount: () => _shakeAmount,
    setDepth,
    dispose
  }
}
