import { MeshPhysicalMaterial, MeshStandardMaterial, ShaderMaterial } from 'three'
import { WINDOW_LIGHT, WORKSHOP_STONE, WORKSHOP_WOOD } from '../../palette'
import type { SceneTier } from './detectSceneTier'
import { FLOOR_PLANE_D, FLOOR_PLANE_W, PLATFORM_CLEAR_RADIUS } from './stageConstants'

const FLOOR_VIGNETTE_RADIUS = Math.max(FLOOR_PLANE_W, FLOOR_PLANE_D) * 0.42

export function createWoodWallMaterial(): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uWoodColor: { value: WORKSHOP_WOOD }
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
      uniform vec3 uWoodColor;

      void main() {
        float grain = 0.03 * sin(vWorldPos.x * 14.0) * sin(vWorldPos.y * 11.0);
        vec3 base = uWoodColor + vec3(grain);
        gl_FragColor = vec4(base, 1.0);
      }
    `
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
    emissiveIntensity: 0.48,
    roughness: 0.35,
    metalness: 0,
    transparent: true,
    opacity: 0.88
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
        float edgeAo = 1.0 - 0.22 * (
          smoothstep(uPlatformRadius - 0.18, uPlatformRadius, dist) *
          (1.0 - smoothstep(uPlatformRadius, uPlatformRadius + 0.22, dist))
        );

        vec3 wood = uWoodColor.rgb * 0.42 + vec3(0.02, 0.018, 0.024);
        vec3 stone = uStoneColor.rgb * 0.38 + vec3(0.018, 0.02, 0.028);

        float grainFine = sin(xz.x * 18.0) * sin(xz.y * 14.0);
        float grainMed = sin(xz.x * 6.8 + xz.y * 0.6) * sin(xz.y * 5.4);
        float grainCoarse = sin((xz.x + xz.y) * 2.6);
        float grain = 0.016 * grainFine + 0.011 * grainMed + 0.007 * grainCoarse;

        float speckle = (hash(floor(xz * 48.0)) - 0.5) * 0.018;

        float tileSize = 1.75;
        vec2 tileUv = xz / tileSize;
        float tilePatch = 0.5 + 0.5 * sin(tileUv.x * 3.14159) * cos(tileUv.y * 3.14159);
        vec2 tileFract = fract(tileUv);
        float joint = min(
          min(tileFract.x, 1.0 - tileFract.x),
          min(tileFract.y, 1.0 - tileFract.y)
        );
        float tileVar = mix(0.9, 1.05, tilePatch);
        float tileJoint = 1.0 - 0.12 * smoothstep(0.07, 0.0, joint);

        float vignette = 1.0 - 0.28 * smoothstep(uFloorExtent * 0.55, uFloorExtent * 0.95, dist);

        vec3 surface = mix(wood, stone, platformMask * 0.82 + 0.12);
        surface *= tileVar * tileJoint * edgeAo * vignette;
        surface += vec3(grain + speckle);

        gl_FragColor = vec4(clamp(surface, 0.0, 1.0), 1.0);
      }
    `
  })
}
