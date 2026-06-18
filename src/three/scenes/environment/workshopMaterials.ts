import { MeshPhysicalMaterial, MeshStandardMaterial, ShaderMaterial } from 'three'
import { WINDOW_LIGHT, WORKSHOP_STONE, WORKSHOP_WOOD } from '../../palette'
import type { SceneTier } from './detectSceneTier'
import { FLOOR_PLANE_D, FLOOR_PLANE_W, PLATFORM_CLEAR_RADIUS } from './stageConstants'

const FLOOR_VIGNETTE_RADIUS = Math.max(FLOOR_PLANE_W, FLOOR_PLANE_D) * 0.42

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

export function createWindowEmissiveMaterial(): MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({
    color: WINDOW_LIGHT,
    emissive: WINDOW_LIGHT,
    emissiveIntensity: 0.66,
    roughness: 0.35,
    metalness: 0,
    transparent: true,
    opacity: 0.92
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
      uStoneColor: { value: WORKSHOP_STONE }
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

        // Low-frequency stone slab variation — no tile joints (workshop-env-v2 moiré fix).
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

        gl_FragColor = vec4(clamp(surface, 0.0, 1.0), 1.0);
      }
    `
  })
}
