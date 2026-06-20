import { Color, MeshPhysicalMaterial, MeshStandardMaterial, ShaderMaterial } from 'three'
import { WINDOW_LIGHT, WORKSHOP_STONE, WORKSHOP_WOOD } from '../../palette'
import type { ScrollState } from '../../core/Loop'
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
    emissiveIntensity: 0.66,
    roughness: 0.72,
    metalness: 0,
    transparent: true,
    opacity: 0.58,
    transmission: 0.22,
    thickness: 0.4,
    ior: 1.45,
    envMapIntensity: 0.48
  })
}

/** @deprecated use createFrostedWindowMaterial — alias for shell import stability */
export const createWindowEmissiveMaterial = createFrostedWindowMaterial

export function createCrateWoodMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#5a4838',
    roughness: 0.88,
    metalness: 0.02,
    emissive: '#1a1410',
    emissiveIntensity: 0.08,
    envMapIntensity: 0.42
  })
}

export function createIronBandMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#2a2420',
    roughness: 0.48,
    metalness: 0.72,
    emissive: '#0a0806',
    emissiveIntensity: 0.04,
    envMapIntensity: 0.55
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

export function createPaperMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#e8e4dc',
    emissive: '#e8e4dc',
    emissiveIntensity: 0.04,
    roughness: 0.92,
    metalness: 0,
    envMapIntensity: 0.34
  })
}

export function createRopeMaterial(): MeshStandardMaterial {
  return new MeshStandardMaterial({
    color: '#4a3c2e',
    roughness: 0.95,
    metalness: 0
  })
}

export function createFloorMaterial(tier: SceneTier): MeshStandardMaterial | ShaderMaterial {
  if (tier === 'lite') {
    return new MeshStandardMaterial({
      color: WORKSHOP_STONE,
      roughness: 0.88,
      metalness: 0.02
    })
  }

  return new ShaderMaterial({
    uniforms: {
      uPlatformRadius: { value: PLATFORM_CLEAR_RADIUS },
      uFloorExtent: { value: FLOOR_VIGNETTE_RADIUS },
      uWoodColor: { value: WORKSHOP_WOOD },
      uStoneColor: { value: WORKSHOP_STONE },
      uSignal: { value: 0 },
      uReveal: { value: 0 },
      uSignalColor: { value: SIGNAL_POOL_COLOR.clone() },
      uRevealColor: { value: REVEAL_POOL_COLOR.clone() }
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

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      void main() {
        vec2 xz = vWorldPos.xz;
        float dist = length(xz);

        float platformMask = smoothstep(uPlatformRadius, uPlatformRadius + 0.35, dist);
        float edgeAo = 1.0 - 0.30 * (
          smoothstep(uPlatformRadius - 0.18, uPlatformRadius, dist) *
          (1.0 - smoothstep(uPlatformRadius, uPlatformRadius + 0.28, dist))
        );

        vec3 wood = uWoodColor.rgb * 0.56 + vec3(0.024, 0.022, 0.028);
        vec3 stone = uStoneColor.rgb * 0.54 + vec3(0.022, 0.024, 0.03);

        float grainMed = sin(xz.x * 4.2 + xz.y * 0.6) * sin(xz.y * 3.6);
        float grainCoarse = sin((xz.x + xz.y) * 1.8);
        float grain = 0.008 * grainMed + 0.006 * grainCoarse;

        float speckle = (hash(floor(xz * 22.0)) - 0.5) * 0.012;

        float slabSize = 8.0;
        vec2 slabCell = floor(xz / slabSize);
        float slabHash = hash(slabCell);
        float slabVar = mix(0.97, 1.03, slabHash);
        float macro =
          0.5 + 0.5 * sin(xz.x * 0.18 + slabHash * 2.1) * sin(xz.y * 0.15 + slabHash * 1.7);
        float macroVar = mix(0.96, 1.04, macro);

        float vignette = 1.0 - 0.18 * smoothstep(uFloorExtent * 0.55, uFloorExtent * 0.95, dist);

        vec3 surface = mix(wood, stone, platformMask * 0.82 + 0.12);
        surface *= slabVar * macroVar * edgeAo * vignette;
        surface += vec3(grain + speckle);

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
