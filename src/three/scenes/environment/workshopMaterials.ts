import { MeshPhysicalMaterial, MeshStandardMaterial, ShaderMaterial } from 'three'
import { WINDOW_LIGHT, WORKSHOP_STONE, WORKSHOP_WOOD } from '../../palette'
import type { SceneTier } from './detectSceneTier'
import { PLATFORM_CLEAR_RADIUS } from './stageConstants'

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
      uPlatformRadius: { value: PLATFORM_CLEAR_RADIUS }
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

      void main() {
        float dist = length(vWorldPos.xz);
        float platformMask = smoothstep(uPlatformRadius, uPlatformRadius + 0.35, dist);
        vec3 wood = vec3(0.10, 0.08, 0.06);
        vec3 stone = vec3(0.14, 0.11, 0.09);
        float grain = 0.04 * sin(vWorldPos.x * 14.0) * sin(vWorldPos.z * 11.0);
        vec3 base = mix(wood + grain, stone, (1.0 - platformMask) * 0.55 + platformMask * 0.85);
        gl_FragColor = vec4(base, 1.0);
      }
    `
  })
}
