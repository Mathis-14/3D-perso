# RESEARCH-08 — IBL / PMREM Metal Read

**Lens:** R08 — torus lum 70→80–92 without bloom  
**Repo:** hdr-pmrem-v1, `STAGE_ENV_INTENSITY_HDR=0.56`, torus envMapIntensity 1.12  
**Design-lock:** yes (no bloom PR bundled)

## Findings

1. **PMREMGenerator** prefilters HDR into roughness-dependent mips — required for correct PBR. ([ramijames IBL](https://www.ramijames.com/learn-threejs/lighting/environment-maps))
2. **Metal read = metalness × roughness × envMapIntensity × albedo.** Raising envMapIntensity alone risks bloom at overload — repo uses **NoToneMapping** on renderer, ACES in composer only.
3. **Plain albedo + HDR:** Flat hex colors can look washed or burnt under ACES+IBL; **albedo maps** add midtone breakup that reads brighter without peak clip. ([Stack Overflow ACES plain colors](https://stackoverflow.com/questions/63267940/material-using-plain-colours-getting-burnt-when-using-three-acesfilmictonemappin))
4. **scene.environment vs background:** Repo correctly keeps `FOG_WORKSHOP` background, not env as sky — PMREM 256³ is fine for lighting.
5. **Torus lum gap:** Likely **albedo + normal contrast** before raising `scene.environmentIntensity` (hold 0.56 per hdr-pmrem REPORT).

## Recommended tuning order

1. Albedo/roughness maps on torus (coil-albedo-v1)
2. 1024 normal/AO (coil-maps-1k-v1)
3. If still <80: bump torus `envMapIntensity` 1.12→1.18 max (probe-gated)
4. Do **not** touch bloomConstants in coil PRs

## Risks

- Over-bright torus at step-05 overload cross-talk (monitor columnWhiteRatio).

## Design-lock compliance

**Yes**
