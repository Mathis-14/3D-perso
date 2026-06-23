import { Color, MeshPhysicalMaterial, MeshStandardMaterial, ShaderMaterial, Vector2 } from 'three'
import { WINDOW_LIGHT, WORKSHOP_STONE, WORKSHOP_WOOD } from '../../palette'
import type { ScrollState } from '../../core/Loop'
import { resolveContactAoAnchors } from './crateFraming'
import type { SceneTier } from './detectSceneTier'
import { FLOOR_PLANE_D, FLOOR_PLANE_W, PLATFORM_CLEAR_RADIUS } from './stageConstants'

const FLOOR_VIGNETTE_RADIUS = Math.max(FLOOR_PLANE_W, FLOOR_PLANE_D) * 0.42
const SIGNAL_POOL_COLOR = new Color('#303848')
const REVEAL_POOL_COLOR = new Color('#8aa8c8')

export function createWoodWallMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#3a3028',
    roughness: 0.9,
    metalness: 0.02,
    envMapIntensity: 0.36
  })
}

export function createBeamMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#44382e',
    roughness: 0.9,
    metalness: 0.02,
    emissive: '#2a2218',
    emissiveIntensity: 0.1,
    envMapIntensity: 0.36
  })
}

export function createMullionMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: WORKSHOP_STONE,
    roughness: 0.55,
    metalness: 0.65
  })
}

export function createWindowFrameMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: WORKSHOP_WOOD,
    roughness: 0.9,
    metalness: 0.02
  })
}

export function createFrostedWindowMaterial(): MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({
    color: '#c8d4e8',
    emissive: WINDOW_LIGHT,
    emissiveIntensity: 0.88,
    roughness: 0.68,
    metalness: 0,
    transparent: true,
    opacity: 0.72,
    transmission: 0.28,
    thickness: 0.5,
    ior: 1.45,
    envMapIntensity: 0.55
  })
}

/** @deprecated use createFrostedWindowMaterial — alias for shell import stability */
export const createWindowEmissiveMaterial = createFrostedWindowMaterial

export function createCrateWoodMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#e8d4c0',
    roughness: 0.88,
    metalness: 0.02,
    emissive: '#3a2818',
    emissiveIntensity: 0.12,
    envMapIntensity: 0.46
  })
}

export function createDepthCrateWoodMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#4a3c30',
    roughness: 0.93,
    metalness: 0.02,
    emissive: '#2a2018',
    emissiveIntensity: 0.1,
    envMapIntensity: 0.36
  })
}

export function createCrateInteriorMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#0e0a08',
    roughness: 0.98,
    metalness: 0,
    emissive: '#060504',
    emissiveIntensity: 0.015,
    envMapIntensity: 0.1
  })
}

export function createIronBandMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#2a2420',
    roughness: 0.56,
    metalness: 0.76,
    emissive: '#1a2838',
    emissiveIntensity: 0.025,
    envMapIntensity: 0.5
  })
}

export function createCrateBandMaterial(): MeshStandardMaterial {
  return createIronBandMaterial()
}

export function createBrickWallMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#252320',
    roughness: 0.92,
    metalness: 0.02,
    envMapIntensity: 0.34
  })
}

export function createBrassPropMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#b8925a',
    roughness: 0.38,
    metalness: 0.82,
    emissive: '#3a2818',
    emissiveIntensity: 0.06,
    envMapIntensity: 0.72
  })
}

export function createBenchMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#3a3028',
    roughness: 0.86,
    metalness: 0.04,
    envMapIntensity: 0.38
  })
}

export function createPlatformLipMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#2a2824',
    roughness: 0.88,
    metalness: 0.04,
    emissive: '#141820',
    emissiveIntensity: 0.06,
    envMapIntensity: 0.38,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2
  })
}

export function createPipePropMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#6a5038',
    roughness: 0.42,
    metalness: 0.78,
    emissive: '#1a1410',
    emissiveIntensity: 0.04,
    envMapIntensity: 0.55
  })
}

export function createStoolMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#3a3028',
    roughness: 0.9,
    metalness: 0.02,
    envMapIntensity: 0.36
  })
}

export function createPaperMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#b8b0a4',
    emissive: '#a8a098',
    emissiveIntensity: 0,
    roughness: 0.94,
    metalness: 0,
    envMapIntensity: 0.12,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  })
}

export function createRopeMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#4a3c2e',
    roughness: 0.95,
    metalness: 0
  })
}

function buildContactAoUniforms(): Record<string, { value: Vector2 }> {
  const anchors = resolveContactAoAnchors()
  const uniforms: Record<string, { value: Vector2 }> = {}
  anchors.forEach((anchor, index) => {
    uniforms[`uContactAo${index}`] = { value: new Vector2(anchor.x, anchor.z) }
  })
  return uniforms
}

export function createFloorMaterial(tier: SceneTier): MeshStandardMaterial | ShaderMaterial {
  if (tier === 'lite') {
    return new MeshStandardMaterial({
      color: WORKSHOP_STONE,
      roughness: 0.88,
      metalness: 0.02
    })
  }

  const contactAoUniforms = buildContactAoUniforms()

  return new ShaderMaterial({
    uniforms: {
      uPlatformRadius: { value: PLATFORM_CLEAR_RADIUS },
      uFloorExtent: { value: FLOOR_VIGNETTE_RADIUS },
      uWoodColor: { value: WORKSHOP_WOOD },
      uStoneColor: { value: WORKSHOP_STONE },
      uSignal: { value: 0 },
      uReveal: { value: 0 },
      uSignalColor: { value: SIGNAL_POOL_COLOR.clone() },
      uRevealColor: { value: REVEAL_POOL_COLOR.clone() },
      uHasMaps: { value: 0 },
      uWoodAlbedo: { value: null },
      uWoodNormal: { value: null },
      uWoodAo: { value: null },
      uStoneAlbedo: { value: null },
      uStoneNormal: { value: null },
      uStoneAo: { value: null },
      ...contactAoUniforms
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorldPos = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec3 vWorldPos;
      uniform float uPlatformRadius;
      uniform float uFloorExtent;
      uniform vec3 uWoodColor;
      uniform vec3 uStoneColor;
      uniform float uSignal;
      uniform float uReveal;
      uniform vec3 uSignalColor;
      uniform vec3 uRevealColor;
      uniform int uHasMaps;
      uniform sampler2D uWoodAlbedo;
      uniform sampler2D uWoodNormal;
      uniform sampler2D uWoodAo;
      uniform sampler2D uStoneAlbedo;
      uniform sampler2D uStoneNormal;
      uniform sampler2D uStoneAo;
      uniform vec2 uContactAo0;
      uniform vec2 uContactAo1;
      uniform vec2 uContactAo2;
      uniform vec2 uContactAo3;
      uniform vec2 uContactAo4;
      uniform vec2 uContactAo5;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float valueNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.55;
        for (int i = 0; i < 4; i++) {
          v += a * valueNoise(p);
          p = p * 2.08 + vec2(1.7, 9.2);
          a *= 0.5;
        }
        return v;
      }

      float propContactAo(vec2 xz) {
        float ao = 1.0;
        ao *= mix(1.0, 0.58, smoothstep(0.72, 0.06, length(xz - uContactAo0)));
        ao *= mix(1.0, 0.62, smoothstep(0.62, 0.05, length(xz - uContactAo1)));
        ao *= mix(1.0, 0.58, smoothstep(0.72, 0.06, length(xz - uContactAo2)));
        ao *= mix(1.0, 0.62, smoothstep(0.62, 0.05, length(xz - uContactAo3)));
        ao *= mix(1.0, 0.64, smoothstep(0.58, 0.05, length(xz - uContactAo4)));
        ao *= mix(1.0, 0.64, smoothstep(0.85, 0.08, length(xz - uContactAo5)));
        return ao;
      }

      float woodPlanks(vec2 xz) {
        float plankW = 0.52;
        float row = floor(xz.y / 2.8);
        float stagger = hash(vec2(row, 0.0)) * 0.22;
        float u = fract((xz.x + stagger) / plankW);
        float seam = smoothstep(0.035, 0.0, abs(u - 0.5) - 0.46);
        float grain = sin(xz.y * 14.0 + xz.x * 1.4 + row * 0.8) * 0.012;
        return 1.0 - seam * 0.22 + grain;
      }

      float stoneSlabs(vec2 xz) {
        vec2 slabSize = vec2(3.6, 3.2);
        vec2 cell = floor(xz / slabSize);
        vec2 uv = fract(xz / slabSize);
        float mortarX = smoothstep(0.04, 0.0, min(uv.x, 1.0 - uv.x));
        float mortarY = smoothstep(0.04, 0.0, min(uv.y, 1.0 - uv.y));
        float mortar = max(mortarX, mortarY);
        float slabVar = mix(0.94, 1.06, hash(cell));
        return slabVar * (1.0 - mortar * 0.18);
      }

      void main() {
        vec2 xz = vWorldPos.xz;
        float dist = length(xz);

        float platformMask = smoothstep(uPlatformRadius, uPlatformRadius + 0.42, dist);
        float edgeAo = 1.0 - 0.34 * (
          smoothstep(uPlatformRadius - 0.22, uPlatformRadius, dist) *
          (1.0 - smoothstep(uPlatformRadius, uPlatformRadius + 0.32, dist))
        );

        vec3 wood = uWoodColor.rgb * 0.62 + vec3(0.028, 0.024, 0.02);
        vec3 stone = uStoneColor.rgb * 0.58 + vec3(0.024, 0.026, 0.032);

        float micro = fbm(xz * 3.8) * 0.028 - 0.014;
        float macro = fbm(xz * 0.45) * 0.04 - 0.02;

        float plankMod = mix(woodPlanks(xz), stoneSlabs(xz), platformMask * 0.85 + 0.08);
        float contactAo = propContactAo(xz);

        float vignette = 1.0 - 0.16 * smoothstep(uFloorExtent * 0.55, uFloorExtent * 0.95, dist);

        vec3 surface = mix(wood, stone, platformMask * 0.8 + 0.1);
        surface *= plankMod * edgeAo * contactAo * vignette;
        surface += vec3(micro + macro);

        if (uHasMaps == 1) {
          vec2 woodUv = xz * 0.38;
          vec2 stoneUv = xz * 0.24;
          vec3 woodTex = texture2D(uWoodAlbedo, woodUv).rgb;
          vec3 stoneTex = texture2D(uStoneAlbedo, stoneUv).rgb;
          float woodAo = texture2D(uWoodAo, woodUv).r;
          float stoneAo = texture2D(uStoneAo, stoneUv).r;
          vec3 texBlend = mix(woodTex, stoneTex, platformMask * 0.82 + 0.1);
          float aoBlend = mix(woodAo, stoneAo, platformMask);
          surface = mix(surface, texBlend * mix(wood, stone, platformMask) * 1.15, 0.68);
          surface *= mix(1.0, aoBlend, 0.62);
        }

        float signalPool = smoothstep(2.8, 0.35, dist) * uSignal;
        float revealPool = smoothstep(2.2, 0.15, dist) * uReveal;
        surface = mix(surface, uSignalColor * 0.55, signalPool * 0.35);
        surface = mix(surface, uRevealColor * 0.62, revealPool * 0.42);

        gl_FragColor = vec4(clamp(surface, 0.0, 1.0), 1.0);
      }
    `
  })
}

export function computeFloorPhaseUniforms(scroll: ScrollState): { signal: number; reveal: number } {
  const signal = Math.min(1, Math.max(0, scroll.signal))
  const reveal =
    scroll.manualCharge >= 0.5
      ? Math.min(1, (scroll.manualCharge - 0.5) / 0.25)
      : 0
  return { signal, reveal }
}

export function computeWindowBoost(scroll: ScrollState): number {
  return Math.min(0.5, Math.max(scroll.signal, scroll.manualCharge * 0.6))
}

/** Caps emissive window blowout during step-02 signal glow (DESIGN-03). */
export function effectiveWindowBoost(scroll: ScrollState): number {
  const raw = computeWindowBoost(scroll)
  if (scroll.signal > 0.5) {
    return Math.min(raw, 0.3)
  }
  return raw
}
