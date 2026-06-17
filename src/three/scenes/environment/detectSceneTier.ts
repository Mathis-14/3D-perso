export type SceneTier = 'full' | 'lite'

// Mirror TeslaCoil detectFxTier threshold — mobile downgrades env geometry.
export function detectSceneTier(): SceneTier {
  if (typeof window === 'undefined') return 'full'
  return window.innerWidth < 800 ? 'lite' : 'full'
}
