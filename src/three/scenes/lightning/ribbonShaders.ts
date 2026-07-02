// Camera-facing ribbon bolt shaders. The bell life-envelope is evaluated on
// the GPU from uTime, so dead/unborn slots cost no CPU work and collapse to
// zero-width degenerate triangles (no fill cost).

export const ribbonVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uWidthScale;
  uniform float uJitterBlend;
  uniform float uGlobalIntensity;

  attribute vec3 aPrev;
  attribute vec3 aTangent;
  attribute float aSide;
  attribute vec3 aShape;  // width (pre-tapered), along 0..1, strength
  attribute vec4 aTiming; // birth, life, peak, seed
  attribute float aJitter;

  varying float vAcross;
  varying float vAlong;
  varying float vEnvelope;
  varying float vStrength;
  varying float vSeed;

  void main() {
    // temporal smoothing: shape crawls from the previous jitter over a few frames
    float blend = clamp((uTime - aJitter) / max(uJitterBlend, 1e-4), 0.0, 1.0);
    vec3 p = mix(aPrev, position, blend);
    // failsafe: a single NaN vertex rasterizes as a screen-covering garbage
    // triangle on real GPUs (NaN != NaN is the only ES 1.0 NaN test)
    if (p.x != p.x || p.y != p.y || p.z != p.z) p = vec3(0.0);

    float t = clamp((uTime - aTiming.x) / max(aTiming.y, 1e-4), 0.0, 1.0);
    float env = 4.0 * t * (1.0 - t);
    vEnvelope = env * aTiming.z * uGlobalIntensity;

    vec3 worldP = (modelMatrix * vec4(p, 1.0)).xyz;
    // NEVER normalize a possibly-zero tangent: unspawned/collapsed slots have
    // zeroed buffers, normalize(0) is NaN, and NaN * 0 width is still NaN —
    // real GPUs rasterize NaN positions as garbage black triangles
    vec3 tRaw = mat3(modelMatrix) * aTangent;
    float tLen = length(tRaw);
    vec3 tangentW = tLen > 1e-5 ? tRaw / tLen : vec3(0.0, 1.0, 0.0);
    vec3 toCam = normalize(cameraPosition - worldP);
    vec3 across = cross(tangentW, toCam);
    float l = length(across);
    across = l > 1e-4 ? across / l : vec3(1.0, 0.0, 0.0);

    // NEVER collapse width to exactly zero: zero-area triangles rasterize on
    // Metal with 0/0 = NaN varyings, and one NaN pixel smears through the
    // bloom mip chain into full-frame blackouts. Dead bolts are hidden by
    // alpha (vEnvelope = 0), the sub-pixel width just keeps the area finite.
    float w = max(aShape.x * uWidthScale, 5e-4);
    worldP += across * (aSide * w);

    vAcross = aSide;
    vAlong = aShape.y;
    vStrength = aShape.z;
    vSeed = aTiming.w;
    gl_Position = projectionMatrix * viewMatrix * vec4(worldP, 1.0);
  }
`

export const ribbonFragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec3 uCoreColor;
  uniform vec3 uGlowColor;
  uniform float uCoreBoost;

  varying float vAcross;
  varying float vAlong;
  varying float vEnvelope;
  varying float vStrength;
  varying float vSeed;

  float hash11(float p) {
    p = fract(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return fract(p);
  }

  void main() {
    // interpolation can land |vAcross| at 1+epsilon on edge pixels; the old
    // pow(1.0 - d, 2.2) then took a microscopically NEGATIVE base = NaN,
    // which additive blending + the bloom mip chain smear into full-frame
    // blackouts on Metal. min() here is the actual fix, not a nicety.
    float d = min(abs(vAcross), 1.0);
    // white-hot core channel + soft falloff; HDR core feeds the bloom pass
    float core = 1.0 - smoothstep(0.0, 0.30, d);
    float glow = pow(1.0 - d, 2.0);
    float tip = 1.0 - smoothstep(0.82, 1.0, vAlong);
    // electric flicker stays in the intensity domain — kept shallow so the
    // storm shimmers instead of strobing
    float flicker = 0.84 + 0.16 * hash11(vSeed + floor(uTime * 60.0));
    // clamp (= min(max())) is NaN-robust under Metal fast-math, unlike x != x
    float a = clamp(vEnvelope * tip * flicker * 1.15, 0.0, 4.0);
    vec3 col = uGlowColor * glow * (0.44 + 0.76 * vStrength)
             + uCoreColor * core * uCoreBoost * vStrength;
    gl_FragColor = vec4(clamp(col * a, vec3(0.0), vec3(64.0)), a);
  }
`
