'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent } from 'react'
import { HeroCanvas } from './HeroCanvas'
import { ProjectShowcase } from './projects/ProjectShowcase'
import styles from './ImmersiveLanding.module.css'

type LandingPhase = 'intro' | 'signal' | 'reveal' | 'explosion' | 'bright' | 'cta'
const AUTO_HANDOFF_DELAY_MS = 2400
/** Clicks (or Enter/Space) needed to request detonation at full charge. */
const CHARGE_CLICKS_MAX = 12

export function ImmersiveLanding() {
  const [phase, setPhase] = useState<LandingPhase>('intro')
  const [chargeClicks, setChargeClicks] = useState(0)
  const [uiUnlocked, setUiUnlocked] = useState(false)
  const autoHandoffDone = useRef(false)
  const detonateReqSent = useRef(false)

  const chargeProgress = chargeClicks / CHARGE_CLICKS_MAX

  const applyCharge = useCallback(() => {
    if (uiUnlocked || detonateReqSent.current) return
    setChargeClicks((prev) => {
      const next = Math.min(prev + 1, CHARGE_CLICKS_MAX)
      const charge = next / CHARGE_CLICKS_MAX
      window.dispatchEvent(new CustomEvent<{ charge: number }>('hero:charge', { detail: { charge } }))
      return next
    })
  }, [uiUnlocked])

  useEffect(() => {
    if (chargeClicks < CHARGE_CLICKS_MAX || detonateReqSent.current || uiUnlocked) return
    detonateReqSent.current = true
    window.dispatchEvent(new CustomEvent('hero:detonate-requested'))
  }, [chargeClicks, uiUnlocked])

  const clickLabel = chargeClicks === 0 ? 'Click to start' : 'Click to charge'
  const chargePrompt =
    chargeClicks === 0
      ? 'Wake the coil'
      : chargeProgress < 0.55
        ? 'Charge rising'
        : chargeProgress < 1
          ? 'Detonation imminent'
          : 'Releasing'

  useEffect(() => {
    if (uiUnlocked) {
      setPhase('bright')
      return
    }

    if (chargeProgress <= 0) setPhase('intro')
    else if (chargeProgress < 0.42) setPhase('signal')
    else if (chargeProgress < 0.78) setPhase('reveal')
    else setPhase('explosion')
  }, [chargeProgress, uiUnlocked])

  useEffect(() => {
    let autoHandoffTimer: number | null = null
    const autoAdvanceToBright = () => {
      if (autoHandoffDone.current) return
      autoHandoffDone.current = true
      autoHandoffTimer = window.setTimeout(() => {
        setUiUnlocked(true)
        window.scrollTo({ top: 0, behavior: 'auto' })
      }, AUTO_HANDOFF_DELAY_MS)
    }

    const onDetonated = () => {
      autoAdvanceToBright()
    }

    window.addEventListener('hero:detonated', onDetonated)

    return () => {
      if (autoHandoffTimer !== null) window.clearTimeout(autoHandoffTimer)
      window.removeEventListener('hero:detonated', onDetonated)
    }
  }, [])

  const onChargeKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (uiUnlocked) return
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      applyCharge()
    }
  }

  const onChargeClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    applyCharge()
  }

  return (
    <main className={styles.page} data-phase={phase} data-ui-unlocked={uiUnlocked}>
      <HeroCanvas />

      {/* Bright wash that fades in once the explosion completes; sits over the canvas. */}
      <div className={styles.brightOverlay} aria-hidden />

      <div className={styles.scrollRail}>
        <section className={styles.viewport} aria-label="Mathis Villaret immersive profile">
          <header className={styles.nav} aria-label="Primary">
            <span className={styles.brand}>Mathis Villaret — HEC × ENSAE</span>
            <div className={styles.navLinks}>
              <a href="https://github.com/Mathis-14">GitHub</a>
              <a href="https://www.linkedin.com/in/mathis-villaret/">LinkedIn</a>
            </div>
          </header>

          <section className={styles.heroCopy} aria-label="Mathis Villaret">
            <span className={styles.eyebrow}>Mathis Villaret · HEC × ENSAE</span>
            <h1>Build. From business to engineering.</h1>
            <p>Shipping full-stack AI products and quantitative research.</p>
          </section>

          {!uiUnlocked ? (
            <div
              className={styles.chargeOverlay}
              tabIndex={0}
              role="button"
              aria-label={clickLabel}
              onClick={onChargeClick}
              onKeyDown={onChargeKeyDown}
              onWheel={(e) => e.preventDefault()}
              onTouchMove={(e) => e.preventDefault()}
            >
              <div className={styles.chargeClickBand}>
                <span
                  className={styles.chargeOrb}
                  aria-hidden="true"
                >
                  {clickLabel}
                </span>
                <p
                  id="charge-prompt"
                  className={styles.chargePrompt}
                  aria-live="polite"
                  aria-atomic="true"
                >
                  {chargePrompt}
                </p>
                <div
                  className={styles.chargeMeter}
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={CHARGE_CLICKS_MAX}
                  aria-valuenow={chargeClicks}
                  aria-labelledby="charge-prompt"
                >
                  <div
                    className={styles.chargeMeterFill}
                    style={{ width: `${chargeProgress * 100}%` }}
                  />
                </div>
                <span
                  className={styles.chargeHint}
                >
                  Space / Enter
                </span>
              </div>
            </div>
          ) : null}

          {uiUnlocked ? (
            <div
              className={styles.postHandoffScrollProbe}
              aria-hidden="true"
            >
              Scroll enabled
            </div>
          ) : null}

          {/* Bright project showcase — only visible/interactive during 'bright' and 'cta'. */}
          <div className={styles.brightStage}>
            <ProjectShowcase />
          </div>
        </section>
      </div>
    </main>
  )
}
