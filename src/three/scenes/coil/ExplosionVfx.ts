import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  DynamicDrawUsage,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  OrthographicCamera,
  PlaneGeometry,
  PointLight,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  TetrahedronGeometry,
  Vector3,
  MathUtils,
  type WebGLRenderer
} from 'three'
import { Bolt, type BoltSettings } from '../lightning/Bolt'

export interface ExplosionVfx {
  group: Group
  fire: (origin: Vector3, time: number) => void
  reset: () => void
  tick: (
    time: number,
    dt: number,
    age: number,
    overload: number,
    bright: number,
    sceneDissolved: boolean,
    reducedMotion: boolean
  ) => void
  renderOverlay: (renderer: WebGLRenderer) => void
  dispose: () => void
}

interface ExplosionVfxOptions {
  lite?: boolean
  coreY: number
}

const whiteHot = new Color('#fff4da')
const ember = new Color('#ff3d1a')
const tmpColor = new Color()
const tmpMatrix = new Matrix4()
const tmpQuat = new Quaternion()
const tmpPos = new Vector3()
const tmpScale = new Vector3()
const tmpDir = new Vector3()
const tmpAxis = new Vector3()
const VFX_FLASH_FADE_START = 4.42
const VFX_FLASH_FADE_END = 4.95

export function createExplosionVfx(opts: ExplosionVfxOptions): ExplosionVfx {
  const group = new Group()
  group.visible = false

  const secondaryLightning = createSecondaryLightning(opts.lite)
  const coilDisintegration = createCoilDisintegration(opts.lite)
  const debris = createExplosionDebris(opts.lite)
  const smoke = createExplosionSmoke(opts.lite)
  const sparks = createExplosionSparks(opts.lite)
  const core = createExpandingLightningSphere()

  group.add(smoke.group)
  group.add(coilDisintegration.group)
  group.add(debris.group)
  group.add(sparks.group)
  group.add(secondaryLightning.group)
  group.add(core.group)

  const origin = new Vector3(0, opts.coreY, 0)
  let active = false

  const fire: ExplosionVfx['fire'] = (o, time) => {
    active = true
    group.visible = true
    origin.copy(o)
    secondaryLightning.fire(origin, time)
    coilDisintegration.fire(origin)
    debris.fire(origin)
    smoke.fire(origin)
    sparks.fire(origin)
    core.fire(origin)
  }

  const reset: ExplosionVfx['reset'] = () => {
    active = false
    group.visible = false
    secondaryLightning.reset()
    coilDisintegration.reset()
    debris.reset()
    smoke.reset()
    sparks.reset()
    core.reset()
  }

  const tick: ExplosionVfx['tick'] = (time, _dt, age, overload, bright, sceneDissolved, reducedMotion) => {
    if (!active) return
    if (age < 0 || sceneDissolved) {
      reset()
      return
    }

    const flashFade = 1 - smoothBand(age, VFX_FLASH_FADE_START, VFX_FLASH_FADE_END)
    const revealFade = 1 - MathUtils.clamp(bright * 1.28, 0, 1)
    const visibility = MathUtils.clamp(flashFade * revealFade, 0, 1)
    if (visibility <= 0.001) {
      reset()
      return
    }

    group.visible = true
    secondaryLightning.tick(time, age, overload, visibility, reducedMotion)
    coilDisintegration.tick(age, visibility)
    debris.tick(age, visibility)
    smoke.tick(age, visibility)
    sparks.tick(age, visibility)
    core.tick(age, overload, visibility)
  }

  const dispose = () => {
    secondaryLightning.dispose()
    coilDisintegration.dispose()
    debris.dispose()
    smoke.dispose()
    sparks.dispose()
    core.dispose()
  }

  const renderOverlay: ExplosionVfx['renderOverlay'] = (renderer) => {
    core.renderOverlay(renderer)
  }

  return { group, fire, reset, tick, renderOverlay, dispose }
}

interface LightningSlot {
  bolt: Bolt
  source: Vector3
  dest: Vector3
  birth: number
  life: number
  strength: number
  kind: 'major' | 'radial' | 'crown'
}

function createSecondaryLightning(lite = false) {
  const group = new Group()
  group.visible = false
  const count = lite ? 34 : 68
  const origin = new Vector3()
  const slots: LightningSlot[] = []

  for (let i = 0; i < count; i += 1) {
    const strength = i < count * 0.18 ? 1 : MathUtils.lerp(0.38, 0.84, Math.random())
    const bolt = new Bolt(strength > 0.92 ? whiteHot : ember)
    group.add(bolt.mesh)
    slots.push({
      bolt,
      source: new Vector3(),
      dest: new Vector3(),
      birth: -1,
      life: 0.12,
      strength,
      kind: i % 9 === 0 ? 'major' : i % 3 === 0 ? 'crown' : 'radial'
    })
  }

  const fire = (o: Vector3, time: number) => {
    origin.copy(o)
    group.visible = true
    for (let i = 0; i < slots.length; i += 1) {
      const slot = slots[i]!
      slot.birth = time - (i % 18) * 0.009
      slot.life = MathUtils.lerp(0.08, 0.24, Math.random())
      pickLightningEndpoints(slot, origin)
      slot.bolt.regenerate(slot.source, slot.dest, settingsForLightning(slot.strength))
      slot.bolt.setEnvelope(0.35, 1.1 * slot.strength)
    }
  }

  const reset = () => {
    group.visible = false
    for (const slot of slots) slot.bolt.setEnvelope(0, 0)
  }

  const tick = (time: number, age: number, overload: number, visibility: number, reducedMotion: boolean) => {
    const ignition = Math.max(0, 1 - smoothBand(age, 0.05, 0.56))
    const rupture = smoothBand(age, 0.72, 1.5) * (1 - smoothBand(age, 2.75, 3.55))
    const flashSurge = smoothBand(age, 2.6, 4.12) * (1 - smoothBand(age, 4.35, 4.85))
    const plasma = MathUtils.clamp(overload * 0.55 + ignition * 0.28 + rupture * 0.75 + flashSurge * 0.45, 0, 1)
    const peak = (reducedMotion ? 0.5 : 1.05) * visibility * (0.45 + plasma * 0.75)
    group.visible = peak > 0.01
    if (!group.visible) return

    for (const slot of slots) {
      const t = (time - slot.birth) / slot.life
      if (t >= 1 && plasma > 0.04) {
        slot.birth = time
        slot.life = MathUtils.lerp(0.07, 0.2, Math.random()) * MathUtils.lerp(1.15, 0.72, plasma)
        pickLightningEndpoints(slot, origin)
        slot.bolt.regenerate(slot.source, slot.dest, settingsForLightning(slot.strength * (0.7 + plasma * 0.45)))
      } else if (t >= 0) {
        if (Math.random() < 0.08 + plasma * 0.18) {
          pickLightningEndpoints(slot, origin)
          slot.bolt.regenerate(slot.source, slot.dest, settingsForLightning(slot.strength * (0.75 + plasma * 0.4)))
        }
        const color = tmpColor.copy(ember).lerp(whiteHot, slot.strength > 0.92 ? 0.72 : plasma * 0.28)
        slot.bolt.setColor(color)
        slot.bolt.setEnvelope(MathUtils.clamp(t, 0, 1), peak * slot.strength)
      } else {
        slot.bolt.setEnvelope(0, 0)
      }
    }
  }

  const dispose = () => {
    for (const slot of slots) slot.bolt.dispose()
  }

  return { group, fire, reset, tick, dispose }
}

interface DebrisParticle {
  velocity: Vector3
  axis: Vector3
  delay: number
  scale: number
  spin: number
}

interface CoilShard {
  localOffset: Vector3
  velocity: Vector3
  axis: Vector3
  delay: number
  scale: number
  spin: number
  heat: number
}

function createCoilDisintegration(lite = false) {
  const group = new Group()
  group.visible = false
  const count = lite ? 110 : 250
  const geometry = new TetrahedronGeometry(1, 0)
  const shardMaterial = new MeshBasicMaterial({
    color: '#17100d',
    transparent: true,
    opacity: 0,
    depthWrite: true
  })
  const hotMaterial = new MeshBasicMaterial({
    color: '#ff6b1a',
    transparent: true,
    opacity: 0,
    blending: AdditiveBlending,
    depthWrite: false
  })
  const shardMesh = new InstancedMesh(geometry, shardMaterial, count)
  const hotMesh = new InstancedMesh(geometry, hotMaterial, count)
  shardMesh.instanceMatrix.setUsage(DynamicDrawUsage)
  hotMesh.instanceMatrix.setUsage(DynamicDrawUsage)
  shardMesh.frustumCulled = false
  hotMesh.frustumCulled = false
  group.add(shardMesh, hotMesh)

  const origin = new Vector3()
  const shards: CoilShard[] = []
  for (let i = 0; i < count; i += 1) {
    const localOffset = sampleCoilLocalOffset(i)
    tmpDir.set(localOffset.x, localOffset.y * 0.2, localOffset.z)
    if (tmpDir.lengthSq() < 0.001) randomBlastDirection(tmpDir)
    tmpDir.normalize()
    tmpDir.y += MathUtils.lerp(0.14, 0.72, Math.random())
    tmpDir.normalize()
    shards.push({
      localOffset,
      velocity: tmpDir.clone().multiplyScalar(MathUtils.lerp(1.3, 5.4, Math.random() ** 0.55)),
      axis: randomBlastDirection(),
      delay: shardDelayForLocalOffset(localOffset),
      scale: MathUtils.lerp(0.014, 0.082, Math.random() ** 1.55),
      spin: MathUtils.lerp(4.0, 15.0, Math.random()),
      heat: Math.random()
    })
  }

  const fire = (o: Vector3) => {
    origin.copy(o)
    group.visible = true
  }

  const reset = () => {
    group.visible = false
    shardMaterial.opacity = 0
    hotMaterial.opacity = 0
  }

  const tick = (age: number, visibility: number) => {
    const burstIn = smoothBand(age, 0.72, 1.35)
    const fade = (1 - smoothBand(age, 3.12, 3.85)) * visibility
    const energy = burstIn * fade
    shardMaterial.opacity = 0.86 * energy
    hotMaterial.opacity = 0.68 * energy * (1 - smoothBand(age, 2.45, 3.32))
    group.visible = energy > 0.004
    if (!group.visible) return

    for (let i = 0; i < shards.length; i += 1) {
      const shard = shards[i]!
      const localAge = age - shard.delay
      if (localAge < 0) {
        tmpScale.setScalar(0)
        tmpMatrix.compose(origin, tmpQuat.identity(), tmpScale)
        shardMesh.setMatrixAt(i, tmpMatrix)
        hotMesh.setMatrixAt(i, tmpMatrix)
        continue
      }
      const travel = 1 - Math.exp(-localAge * 1.15)
      tmpPos.copy(origin).add(shard.localOffset).addScaledVector(shard.velocity, travel)
      tmpPos.y += localAge * 0.18 - localAge * localAge * 0.12
      tmpQuat.setFromAxisAngle(shard.axis, localAge * shard.spin)
      const scale = shard.scale * MathUtils.lerp(0.2, 1.22, Math.min(1, localAge * 2.8))
      tmpScale.set(scale, scale * MathUtils.lerp(0.55, 1.75, (i % 11) / 10), scale)
      tmpMatrix.compose(tmpPos, tmpQuat, tmpScale)
      shardMesh.setMatrixAt(i, tmpMatrix)

      const hotScale = scale * MathUtils.lerp(0.42, 0.82, shard.heat)
      tmpScale.set(hotScale, hotScale, hotScale)
      tmpMatrix.compose(tmpPos, tmpQuat, tmpScale)
      hotMesh.setMatrixAt(i, tmpMatrix)
    }
    shardMesh.instanceMatrix.needsUpdate = true
    hotMesh.instanceMatrix.needsUpdate = true
  }

  const dispose = () => {
    geometry.dispose()
    shardMaterial.dispose()
    hotMaterial.dispose()
  }

  return { group, fire, reset, tick, dispose }
}

function createExplosionDebris(lite = false) {
  const group = new Group()
  group.visible = false
  const count = lite ? 72 : 168
  const geometry = new TetrahedronGeometry(1, 0)
  const debrisMaterial = new MeshBasicMaterial({
    color: '#120b09',
    transparent: true,
    opacity: 0,
    depthWrite: true
  })
  const glowMaterial = new MeshBasicMaterial({
    color: '#ff4a1a',
    transparent: true,
    opacity: 0,
    blending: AdditiveBlending,
    depthWrite: false
  })
  const debrisMesh = new InstancedMesh(geometry, debrisMaterial, count)
  const glowMesh = new InstancedMesh(geometry, glowMaterial, count)
  debrisMesh.instanceMatrix.setUsage(DynamicDrawUsage)
  glowMesh.instanceMatrix.setUsage(DynamicDrawUsage)
  debrisMesh.frustumCulled = false
  glowMesh.frustumCulled = false
  group.add(debrisMesh, glowMesh)

  const particles: DebrisParticle[] = []
  const origin = new Vector3()
  for (let i = 0; i < count; i += 1) {
    particles.push({
      velocity: randomBlastDirection().multiplyScalar(MathUtils.lerp(1.8, 7.2, Math.random() ** 0.65)),
      axis: randomBlastDirection(),
      delay: Math.random() * 0.22,
      scale: MathUtils.lerp(0.018, 0.105, Math.random() ** 1.8),
      spin: MathUtils.lerp(2.2, 11, Math.random())
    })
  }

  const fire = (o: Vector3) => {
    origin.copy(o)
    group.visible = true
  }

  const reset = () => {
    group.visible = false
    debrisMaterial.opacity = 0
    glowMaterial.opacity = 0
  }

  const tick = (age: number, visibility: number) => {
    const fade = (1 - smoothBand(age, 2.45, 3.85)) * visibility
    const burst = 1 - smoothBand(age, 0.8, 2.6)
    debrisMaterial.opacity = 0.82 * fade
    glowMaterial.opacity = 0.42 * fade * burst
    group.visible = fade > 0.005
    if (!group.visible) return

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i]!
      const t = Math.max(0, age - p.delay)
      const drag = 1 - Math.exp(-t * 1.4)
      tmpPos.copy(origin).addScaledVector(p.velocity, drag)
      tmpPos.y += Math.sin(t * 4 + i) * 0.04 - t * t * 0.18
      tmpQuat.setFromAxisAngle(p.axis, t * p.spin)
      const scale = p.scale * MathUtils.lerp(0.45, 1.25, Math.min(1, t * 4))
      tmpScale.set(scale, scale * MathUtils.lerp(0.6, 1.35, (i % 7) / 6), scale)
      tmpMatrix.compose(tmpPos, tmpQuat, tmpScale)
      debrisMesh.setMatrixAt(i, tmpMatrix)

      const glowScale = scale * 0.58
      tmpScale.set(glowScale, glowScale, glowScale)
      tmpMatrix.compose(tmpPos, tmpQuat, tmpScale)
      glowMesh.setMatrixAt(i, tmpMatrix)
    }
    debrisMesh.instanceMatrix.needsUpdate = true
    glowMesh.instanceMatrix.needsUpdate = true
  }

  const dispose = () => {
    geometry.dispose()
    debrisMaterial.dispose()
    glowMaterial.dispose()
  }

  return { group, fire, reset, tick, dispose }
}

interface SmokeParticle {
  direction: Vector3
  delay: number
  baseScale: number
  spin: number
  zSpin: number
}

function createExplosionSmoke(lite = false) {
  const group = new Group()
  group.visible = false
  const count = lite ? 8 : 20
  const geometry = new PlaneGeometry(1, 1)
  const material = new MeshBasicMaterial({
    color: '#7a2418',
    map: createSmokeTexture(),
    transparent: true,
    opacity: 0,
    blending: NormalBlending,
    depthWrite: false,
    side: DoubleSide
  })
  const mesh = new InstancedMesh(geometry, material, count)
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.frustumCulled = false
  group.add(mesh)

  const particles: SmokeParticle[] = []
  const origin = new Vector3()
  for (let i = 0; i < count; i += 1) {
    const dir = randomBlastDirection()
    dir.y = MathUtils.lerp(-0.12, 0.42, Math.random())
    dir.normalize()
    particles.push({
      direction: dir,
      delay: Math.random() * 0.28,
      baseScale: MathUtils.lerp(0.7, 1.7, Math.random()),
      spin: MathUtils.lerp(-0.9, 0.9, Math.random()),
      zSpin: Math.random() * Math.PI * 2
    })
  }

  const fire = (o: Vector3) => {
    origin.copy(o)
    group.visible = true
  }

  const reset = () => {
    group.visible = false
    material.opacity = 0
  }

  const tick = (age: number, visibility: number) => {
    const rise = smoothBand(age, 0.75, 1.55)
    const fade = (1 - smoothBand(age, 2.75, 3.85)) * visibility
    material.opacity = 0.38 * rise * fade
    group.visible = material.opacity > 0.004
    if (!group.visible) return

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i]!
      const t = Math.max(0, age - p.delay)
      const spread = 0.6 + t * 1.75
      tmpPos.copy(origin).addScaledVector(p.direction, spread)
      tmpPos.y += t * 0.22
      tmpQuat.setFromAxisAngle(tmpAxis.set(0, 0, 1), p.zSpin + t * p.spin)
      const scale = p.baseScale * (0.42 + t * 1.15)
      tmpScale.set(scale * 1.45, scale, scale)
      tmpMatrix.compose(tmpPos, tmpQuat, tmpScale)
      mesh.setMatrixAt(i, tmpMatrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }

  const dispose = () => {
    geometry.dispose()
    material.map?.dispose()
    material.dispose()
  }

  return { group, fire, reset, tick, dispose }
}

interface SparkParticle {
  velocity: Vector3
  delay: number
  life: number
}

function createExplosionSparks(lite = false) {
  const group = new Group()
  group.visible = false
  const count = lite ? 120 : 280
  const positions = new Float32Array(count * 2 * 3)
  const geometry = new BufferGeometry()
  const positionAttr = new BufferAttribute(positions, 3)
  positionAttr.setUsage(DynamicDrawUsage)
  geometry.setAttribute('position', positionAttr)
  const material = new LineBasicMaterial({
    color: '#ff5b2a',
    transparent: true,
    opacity: 0,
    blending: AdditiveBlending,
    depthWrite: false
  })
  const lines = new LineSegments(geometry, material)
  lines.frustumCulled = false
  group.add(lines)

  const particles: SparkParticle[] = []
  const origin = new Vector3()
  for (let i = 0; i < count; i += 1) {
    particles.push({
      velocity: randomBlastDirection().multiplyScalar(MathUtils.lerp(4.4, 13.5, Math.random() ** 0.42)),
      delay: Math.random() * 0.36,
      life: MathUtils.lerp(0.22, 0.78, Math.random())
    })
  }

  const fire = (o: Vector3) => {
    origin.copy(o)
    group.visible = true
  }

  const reset = () => {
    group.visible = false
    material.opacity = 0
    positions.fill(0)
    positionAttr.needsUpdate = true
  }

  const tick = (age: number, visibility: number) => {
    const envelope = (1 - smoothBand(age, 2.65, 3.85)) * visibility
    material.opacity = 0.9 * envelope
    group.visible = material.opacity > 0.004
    if (!group.visible) return

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i]!
      const localAge = age - p.delay
      const base = i * 6
      if (localAge < 0 || localAge > p.life) {
        positions[base] = 0
        positions[base + 1] = 0
        positions[base + 2] = 0
        positions[base + 3] = 0
        positions[base + 4] = 0
        positions[base + 5] = 0
        continue
      }

      const t = localAge / p.life
      tmpPos.copy(origin).addScaledVector(p.velocity, localAge)
      tmpPos.y -= localAge * localAge * 0.55
      tmpDir.copy(p.velocity).normalize().multiplyScalar(MathUtils.lerp(0.06, 0.36, 1 - t))
      positions[base] = tmpPos.x
      positions[base + 1] = tmpPos.y
      positions[base + 2] = tmpPos.z
      positions[base + 3] = tmpPos.x - tmpDir.x
      positions[base + 4] = tmpPos.y - tmpDir.y
      positions[base + 5] = tmpPos.z - tmpDir.z
    }
    positionAttr.needsUpdate = true
  }

  const dispose = () => {
    geometry.dispose()
    material.dispose()
  }

  return { group, fire, reset, tick, dispose }
}

function createExpandingLightningSphere() {
  const group = new Group()
  group.visible = false
  const coreGeometry = new SphereGeometry(0.32, 24, 16)
  const haloGeometry = new SphereGeometry(0.8, 32, 16)
  const coreMaterial = new MeshBasicMaterial({
    color: '#fff4dd',
    transparent: true,
    opacity: 0,
    blending: AdditiveBlending,
    depthWrite: false
  })
  const haloMaterial = new MeshBasicMaterial({
    color: '#ff4a1a',
    transparent: true,
    opacity: 0,
    blending: AdditiveBlending,
    depthWrite: false
  })
  const coreMesh = new Mesh(coreGeometry, coreMaterial)
  const haloMesh = new Mesh(haloGeometry, haloMaterial)
  const light = new PointLight('#ff5b2a', 0, 16, 1.4)
  group.add(haloMesh, coreMesh, light)

  const overlayScene = new Scene()
  const overlayCamera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const overlayGeometry = new PlaneGeometry(2, 2)
  const overlayUniforms = {
    uProgress: { value: 0 },
    uCoverage: { value: 0 },
    uOpacity: { value: 0 },
    uTime: { value: 0 }
  }
  const overlayMaterial = new ShaderMaterial({
    transparent: true,
    blending: AdditiveBlending,
    depthTest: false,
    depthWrite: false,
    uniforms: overlayUniforms,
    vertexShader: `
      varying vec2 vUv;

      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uProgress;
      uniform float uCoverage;
      uniform float uOpacity;
      uniform float uTime;

      float hash(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float lightningVeins(vec2 p, float radius, float dist, float angle) {
        float veins = 0.0;
        for (float i = 0.0; i < 7.0; i += 1.0) {
          float phase = i * 1.71 + uTime * (1.7 + i * 0.09);
          float branch = abs(sin(angle * (3.0 + i) + phase + noise(p * (2.6 + i)) * 4.8));
          float radialGate = smoothstep(0.04, radius * 0.9, dist) * (1.0 - smoothstep(radius * 0.92, radius * 1.04, dist));
          veins += smoothstep(0.975, 1.0, branch) * radialGate;
        }
        return clamp(veins, 0.0, 1.0);
      }

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        p.x *= 1.78;
        float dist = length(p);
        float angle = atan(p.y, p.x);

        float radius = mix(0.16, 2.25, uCoverage);
        float body = 1.0 - smoothstep(radius * 0.82, radius * 1.02, dist);
        float shell = smoothstep(radius * 0.62, radius * 0.95, dist) * (1.0 - smoothstep(radius * 0.95, radius * 1.12, dist));
        float center = 1.0 - smoothstep(0.0, radius * 0.42, dist);
        float plasmaNoise = noise(p * 5.8 + vec2(uTime * 0.18, -uTime * 0.13));
        float veins = lightningVeins(p, radius, dist, angle) * (1.0 - smoothstep(0.92, 1.0, uProgress));
        float overexpose = smoothstep(0.76, 1.0, uProgress);

        vec3 plasma = vec3(1.0, 0.18, 0.04) * shell * (0.42 + plasmaNoise * 0.5);
        vec3 core = vec3(1.0, 0.92, 0.72) * body * (0.18 + center * 0.95);
        vec3 electric = vec3(1.0, 0.96, 0.88) * veins * 1.35;
        vec3 whiteout = vec3(1.0, 0.96, 0.9) * body * overexpose * 1.15;
        vec3 color = plasma + core + electric + whiteout;

        float alpha = clamp((body * (0.4 + overexpose * 0.5) + shell * 0.36 + veins * 0.46) * uOpacity, 0.0, 1.0);
        gl_FragColor = vec4(color * uOpacity, alpha);
      }
    `
  })
  const overlayMesh = new Mesh(overlayGeometry, overlayMaterial)
  overlayScene.add(overlayMesh)
  let sphereFullyCovered = false

  const fire = (origin: Vector3) => {
    group.visible = true
    group.position.copy(origin)
    light.position.set(0, 0, 0)
    sphereFullyCovered = false
    overlayUniforms.uProgress.value = 0
    overlayUniforms.uCoverage.value = 0
    overlayUniforms.uOpacity.value = 0
  }

  const reset = () => {
    group.visible = false
    coreMaterial.opacity = 0
    haloMaterial.opacity = 0
    light.intensity = 0
    sphereFullyCovered = false
    overlayUniforms.uProgress.value = 0
    overlayUniforms.uCoverage.value = 0
    overlayUniforms.uOpacity.value = 0
  }

  const tick = (age: number, overload: number, visibility: number) => {
    const sphereProgress = smoothBand(age, 2.72, 4.12)
    const coverageProgress = smoothBand(age, 3.0, 4.12)
    if (coverageProgress >= 0.995) sphereFullyCovered = true

    const handoffFade = 1 - smoothBand(age, 4.52, 4.95)
    const heat = MathUtils.clamp(sphereProgress + overload * 0.08 * sphereProgress, 0, 1)
    const energy = heat * handoffFade * visibility

    if (sphereFullyCovered) {
      group.visible = false
      coreMaterial.opacity = 0
      haloMaterial.opacity = 0
      light.intensity = 0
    } else {
      coreMaterial.opacity = energy * 0.95
      haloMaterial.opacity = energy * 0.36
      light.intensity = energy * 22
      const coreScale = MathUtils.lerp(0.72, 6.8, sphereProgress)
      coreMesh.scale.setScalar(coreScale)
      haloMesh.scale.setScalar(MathUtils.lerp(0.75, 10.8, sphereProgress))
      group.visible = energy > 0.004 && age < 4.52
    }

    overlayUniforms.uProgress.value = sphereFullyCovered ? 1 : sphereProgress
    overlayUniforms.uCoverage.value = sphereFullyCovered ? 1.2 : coverageProgress
    overlayUniforms.uOpacity.value = MathUtils.clamp(
      smoothBand(age, 2.62, 3.0) * handoffFade * visibility,
      0,
      1
    )
    overlayUniforms.uTime.value = age
  }

  const renderOverlay = (renderer: WebGLRenderer) => {
    if (overlayUniforms.uOpacity.value <= 0.001) return
    const prevAutoClear = renderer.autoClear
    renderer.autoClear = false
    renderer.render(overlayScene, overlayCamera)
    renderer.autoClear = prevAutoClear
  }

  const dispose = () => {
    coreGeometry.dispose()
    haloGeometry.dispose()
    overlayGeometry.dispose()
    coreMaterial.dispose()
    haloMaterial.dispose()
    overlayMaterial.dispose()
  }

  return { group, fire, reset, tick, renderOverlay, dispose }
}

function pickLightningEndpoints(slot: LightningSlot, origin: Vector3) {
  const jitterRadius = slot.kind === 'crown' ? 0.92 : 0.42
  const a = Math.random() * Math.PI * 2
  slot.source.set(
    origin.x + Math.cos(a) * jitterRadius * Math.random(),
    origin.y + (Math.random() - 0.5) * 1.5,
    origin.z + Math.sin(a) * jitterRadius * Math.random()
  )

  if (slot.kind === 'major') {
    const side = Math.random() < 0.5 ? -1 : 1
    slot.dest.set(
      side * MathUtils.lerp(6.2, 12.8, Math.random()),
      origin.y + MathUtils.lerp(-0.4, 2.4, Math.random()),
      origin.z + MathUtils.lerp(-1.8, 1.2, Math.random())
    )
    return
  }

  randomBlastDirection(slot.dest)
  slot.dest.y = MathUtils.lerp(-0.22, 0.62, Math.random())
  slot.dest.normalize().multiplyScalar(slot.kind === 'crown' ? MathUtils.lerp(2.4, 6.0, Math.random()) : MathUtils.lerp(1.5, 4.6, Math.random()))
  slot.dest.add(slot.source)
}

function settingsForLightning(strength: number): BoltSettings {
  const s = MathUtils.clamp(strength, 0, 1)
  return {
    trunkPasses: Math.round(MathUtils.lerp(5, 8, s)),
    trunkDisplacement: MathUtils.lerp(0.48, 1.35, s),
    branchCount: Math.round(MathUtils.lerp(6, 18, s)),
    branchLength: MathUtils.lerp(0.8, 2.9, s),
    branchPasses: Math.round(MathUtils.lerp(3, 5, s))
  }
}

function sampleCoilLocalOffset(index: number) {
  const band = index % 5
  const a = (index * 2.399963 + Math.random() * 0.28) % (Math.PI * 2)

  if (band === 0) {
    const y = MathUtils.lerp(-0.92, 0.92, Math.random())
    return new Vector3(Math.cos(a) * 0.58, y, Math.sin(a) * 0.58)
  }
  if (band === 1) {
    const y = MathUtils.lerp(-0.78, 0.78, Math.random())
    return new Vector3(Math.cos(a) * 0.42, y, Math.sin(a) * 0.42)
  }
  if (band === 2) {
    return new Vector3(Math.cos(a) * MathUtils.lerp(0.58, 0.96, Math.random()), 1.06, Math.sin(a) * MathUtils.lerp(0.58, 0.96, Math.random()))
  }
  if (band === 3) {
    return new Vector3(Math.cos(a) * MathUtils.lerp(0.34, 0.78, Math.random()), -1.0, Math.sin(a) * MathUtils.lerp(0.34, 0.78, Math.random()))
  }

  const y = MathUtils.lerp(-0.85, 0.75, Math.random())
  const radius = MathUtils.lerp(0.08, 0.42, Math.random())
  return new Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius)
}

function shardDelayForLocalOffset(localOffset: Vector3) {
  const radius = Math.sqrt(localOffset.x * localOffset.x + localOffset.z * localOffset.z)
  if (localOffset.y > 0.85) return MathUtils.lerp(0.72, 1.18, Math.random())
  if (radius > 0.52) return MathUtils.lerp(0.92, 1.72, Math.random())
  if (radius > 0.32) return MathUtils.lerp(1.08, 2.05, Math.random())
  if (localOffset.y < -0.82) return MathUtils.lerp(1.45, 2.35, Math.random())
  return MathUtils.lerp(1.35, 2.45, Math.random())
}

function randomBlastDirection(out = new Vector3()) {
  const a = Math.random() * Math.PI * 2
  const y = MathUtils.lerp(-0.22, 0.58, Math.random())
  const r = Math.sqrt(Math.max(0.05, 1 - y * y))
  return out.set(Math.cos(a) * r, y, Math.sin(a) * r).normalize()
}

function smoothBand(v: number, a: number, b: number) {
  return MathUtils.smoothstep(MathUtils.clamp((v - a) / (b - a), 0, 1), 0, 1)
}

function createSmokeTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 62)
    gradient.addColorStop(0, 'rgba(255, 130, 86, 0.42)')
    gradient.addColorStop(0.28, 'rgba(126, 34, 20, 0.34)')
    gradient.addColorStop(0.62, 'rgba(36, 13, 10, 0.22)')
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 128, 128)
  }
  const texture = new CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}
