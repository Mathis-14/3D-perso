import { detectSceneTier, type SceneTier } from './detectSceneTier'

export type HeroBootProfile = {
  tier: SceneTier
  maxDpr: number
  loadMaps: boolean
  enableSmaa: boolean
}

const FULL_BOOT: HeroBootProfile = {
  tier: 'full',
  maxDpr: 1.8,
  loadMaps: true,
  enableSmaa: true,
}

const LITE_BOOT: HeroBootProfile = {
  tier: 'lite',
  maxDpr: 1.25,
  loadMaps: false,
  enableSmaa: false,
}

function isSlowOrConstrainedNetwork(): boolean {
  const nav = navigator as Navigator & {
    deviceMemory?: number
    connection?: { saveData?: boolean; effectiveType?: string }
  }

  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return true
  if (nav.connection?.saveData) return true
  if (nav.connection?.effectiveType === 'slow-2g' || nav.connection?.effectiveType === '2g') {
    return true
  }

  return false
}

/** Single boot-time resolver: viewport + device/network signals for DPR, SMAA, and map loads. */
export function resolveHeroBootProfile(): HeroBootProfile {
  if (typeof window === 'undefined') return FULL_BOOT

  if (detectSceneTier() === 'lite') return LITE_BOOT
  if (isSlowOrConstrainedNetwork()) return LITE_BOOT

  return FULL_BOOT
}
