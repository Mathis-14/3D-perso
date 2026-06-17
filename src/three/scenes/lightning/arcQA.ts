const CHARGE_CLICKS_MAX = 12

export interface ArcQAApi {
  reset: () => void
  charge: (clicks: number) => void
  detonate: () => void
  runChargeMatrix: () => void
  logOverloadExpectations: () => void
}

declare global {
  interface Window {
    __arcQA?: ArcQAApi
  }
}

function dispatchCharge(clicks: number) {
  const charge = MathUtilsClamp(clicks / CHARGE_CLICKS_MAX, 0, 1)
  window.dispatchEvent(new CustomEvent<{ charge: number }>('hero:charge', { detail: { charge } }))
  console.info('[arcQA] charge', { clicks, charge })
}

function MathUtilsClamp(v: number, min: number, max: number) {
  return v < min ? min : v > max ? max : v
}

export function mountArcQA(): void {
  if (process.env.NODE_ENV !== 'development') return

  const api: ArcQAApi = {
    reset() {
      dispatchCharge(0)
      console.info('[arcQA] reset')
    },
    charge(clicks) {
      dispatchCharge(Math.round(MathUtilsClamp(clicks, 0, CHARGE_CLICKS_MAX)))
    },
    detonate() {
      dispatchCharge(CHARGE_CLICKS_MAX)
      window.dispatchEvent(new CustomEvent('hero:detonate-requested'))
      console.info('[arcQA] detonate requested')
    },
    runChargeMatrix() {
      const steps = [0, 1, 3, 5, 7, 9, 10, 11, 12] as const
      console.info('[arcQA] charge matrix — pool active slots (full tier):')
      for (const clicks of steps) {
        const pool = activeSlotsExpectation(clicks, 12)
        console.info(`  clicks=${clicks} → pool slots≈${pool}`)
        dispatchCharge(clicks)
      }
    },
    logOverloadExpectations() {
      console.info('[arcQA] overload palette expectations:')
      console.info('  FULL: 96 slots, 8 orange strike indices at floor')
      console.info('  LITE: 48 slots, 8 orange strike indices at floor')
      console.info('  strike indices FULL: [10,22,34,46,58,70,82,94]')
      console.info('  strike indices LITE: [5,11,17,23,29,35,41,47]')
      console.info('  modes FULL: viewport×3, viewportUp×2, downwardColumn×2, cageStrike×3, cage×1, strike×1')
      console.info('  modes LITE: viewport×1, viewportUp×2, cageStrike×2, strike×1')
    }
  }

  window.__arcQA = api
  console.info('[arcQA] mounted — window.__arcQA.{reset,charge,detonate,runChargeMatrix,logOverloadExpectations}')
}

function activeSlotsExpectation(clicks: number, poolSlotCount: number): number {
  if (clicks <= 0 || clicks >= 12) return 0
  const lite = poolSlotCount <= 6
  if (clicks <= 5) {
    const t = (clicks - 1) / 4
    return lite ? Math.round(lerp(1, 2, t)) : Math.round(lerp(2, 4, t))
  }
  if (clicks <= 9) {
    const t = (clicks - 6) / 3
    return lite ? Math.round(lerp(3, 4, t)) : Math.round(lerp(5, 7, t))
  }
  const t = (clicks - 10) / 1
  return lite ? Math.round(lerp(5, 6, t)) : Math.round(lerp(8, 10, t))
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}
