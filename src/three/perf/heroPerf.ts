declare global {
  interface Window {
    __heroPerf?: {
      marks: () => PerformanceEntryList
      measures: () => PerformanceEntryList
      flags: {
        stageEnv?: boolean
        coilMaps?: boolean
        workshopMaps?: boolean
      }
    }
  }
}

function isHeroPerfEnabled(): boolean {
  return (
    process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_HERO_PERF === '1'
  )
}

export function markHero(name: string) {
  if (!isHeroPerfEnabled() || typeof performance === 'undefined') return
  try {
    performance.mark(name)
  } catch {
    // Ignore duplicate marks in strict mode.
  }
}

export function measureHero(name: string, start: string, end: string) {
  if (!isHeroPerfEnabled() || typeof performance === 'undefined') return
  try {
    performance.measure(name, start, end)
  } catch {
    // End mark may not exist yet during boot races.
  }
}

export function mountHeroPerf() {
  if (!isHeroPerfEnabled() || typeof window === 'undefined') return
  window.__heroPerf = {
    marks: () => performance.getEntriesByType('mark'),
    measures: () => performance.getEntriesByType('measure'),
    flags: {
      stageEnv: window.__heroStageEnvReady,
      coilMaps: window.__heroCoilMapsReady,
      workshopMaps: window.__heroWorkshopMapsReady,
    },
  }
}
