'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent } from 'react'
import { HeroCanvas } from './HeroCanvas'
import { ProjectShowcase } from './projects/ProjectShowcase'
import styles from './ImmersiveLanding.module.css'
import { UI_HANDOFF_AT, WHITE_SCREEN_FLASH_AT } from '@/three/core/detonationTiming'

type LandingPhase = 'intro' | 'signal' | 'reveal' | 'explosion' | 'bright' | 'cta'
type TransitionState = 'idle' | 'charging' | 'detonating' | 'revealing' | 'complete'

const REVEAL_AFTER_FLASH_MS = 140
const UI_REVEAL_DELAY_MS = WHITE_SCREEN_FLASH_AT * 1000 + REVEAL_AFTER_FLASH_MS
const UI_COMPLETE_DELAY_MS = Math.max(UI_HANDOFF_AT * 1000, UI_REVEAL_DELAY_MS + 920)
const HANDOFF_FALLBACK_DELAY_MS = UI_COMPLETE_DELAY_MS + 500
/** Clicks (or Enter/Space) needed to request detonation at full charge. */
const CHARGE_CLICKS_MAX = 12

export function ImmersiveLanding() {
  const [transitionState, setTransitionState] = useState<TransitionState>('idle')
  const [chargeClicks, setChargeClicks] = useState(0)
  const [introKilledByFlash, setIntroKilledByFlash] = useState(false)
  const transitionComplete = useRef(false)
  const transitionStateRef = useRef<TransitionState>('idle')
  const detonateReqSent = useRef(false)
  const brightStageRef = useRef<HTMLDivElement | null>(null)

  const chargeProgress = chargeClicks / CHARGE_CLICKS_MAX
  const uiRevealed = transitionState === 'revealing' || transitionState === 'complete'
  const uiInteractive = transitionState === 'complete'
  const detonationActive =
    transitionState === 'detonating' || transitionState === 'revealing' || transitionState === 'complete'
  const phase: LandingPhase = uiRevealed
    ? 'bright'
    : chargeProgress <= 0
      ? 'intro'
      : chargeProgress < 0.42
        ? 'signal'
        : chargeProgress < 0.78
          ? 'reveal'
          : 'explosion'

  useEffect(() => {
    transitionStateRef.current = transitionState
  }, [transitionState])

  const applyCharge = useCallback(() => {
    if (detonationActive || detonateReqSent.current) return
    setChargeClicks((prev) => {
      const next = Math.min(prev + 1, CHARGE_CLICKS_MAX)
      const charge = next / CHARGE_CLICKS_MAX
      window.dispatchEvent(new CustomEvent<{ charge: number }>('hero:charge', { detail: { charge } }))
      return next
    })
  }, [detonationActive])

  useEffect(() => {
    if (detonationActive) return
    setTransitionState(chargeClicks > 0 ? 'charging' : 'idle')
  }, [chargeClicks, detonationActive])

  useEffect(() => {
    if (chargeClicks < CHARGE_CLICKS_MAX || detonateReqSent.current || detonationActive) return
    detonateReqSent.current = true
    window.dispatchEvent(new CustomEvent('hero:detonate-requested'))
  }, [chargeClicks, detonationActive])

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
    let revealTimer: number | null = null
    let completeTimer: number | null = null
    let fallbackTimer: number | null = null

    const clearTimeline = () => {
      if (revealTimer !== null) window.clearTimeout(revealTimer)
      if (completeTimer !== null) window.clearTimeout(completeTimer)
      if (fallbackTimer !== null) window.clearTimeout(fallbackTimer)
    }

    const completeTransition = () => {
      if (transitionComplete.current) return
      transitionComplete.current = true
      transitionStateRef.current = 'complete'
      setTransitionState('complete')
    }

    const startReveal = () => {
      if (transitionComplete.current) return
      if (transitionStateRef.current !== 'revealing') {
        transitionStateRef.current = 'revealing'
        setTransitionState('revealing')
      }
      window.scrollTo({ top: 0, behavior: 'auto' })
      if (completeTimer !== null) window.clearTimeout(completeTimer)
      completeTimer = window.setTimeout(completeTransition, UI_COMPLETE_DELAY_MS - UI_REVEAL_DELAY_MS)
    }

    const onDetonated = () => {
      clearTimeline()
      transitionComplete.current = false
      setIntroKilledByFlash(false)
      transitionStateRef.current = 'detonating'
      setTransitionState('detonating')
      revealTimer = window.setTimeout(startReveal, UI_REVEAL_DELAY_MS)
      completeTimer = window.setTimeout(completeTransition, UI_COMPLETE_DELAY_MS)
      fallbackTimer = window.setTimeout(completeTransition, HANDOFF_FALLBACK_DELAY_MS)
    }

    const onHandoffReady = () => {
      if (transitionStateRef.current === 'detonating') startReveal()
    }

    const onIntroKilledByFlash = () => {
      if (revealTimer !== null) {
        window.clearTimeout(revealTimer)
        revealTimer = null
      }
      setIntroKilledByFlash(true)
      startReveal()
    }

    window.addEventListener('hero:detonated', onDetonated)
    window.addEventListener('hero:handoff-ready', onHandoffReady)
    window.addEventListener('hero:intro-killed-by-flash', onIntroKilledByFlash)

    return () => {
      clearTimeline()
      window.removeEventListener('hero:detonated', onDetonated)
      window.removeEventListener('hero:handoff-ready', onHandoffReady)
      window.removeEventListener('hero:intro-killed-by-flash', onIntroKilledByFlash)
    }
  }, [])

  useEffect(() => {
    if (!uiInteractive) return
    brightStageRef.current?.focus({ preventScroll: true })
  }, [uiInteractive])

  const onChargeKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (detonationActive) return
    if (e.key === ' ' || e.key === 'Space' || e.key === 'Enter') {
      e.preventDefault()
      applyCharge()
    }
  }

  const onChargeClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    applyCharge()
  }

  return (
    <main
      className={styles.page}
      data-phase={phase}
      data-transition-state={transitionState}
      data-ui-revealed={uiRevealed}
      data-ui-interactive={uiInteractive}
      data-intro-killed-by-flash={introKilledByFlash}
    >
      <HeroCanvas />

      <div className={styles.portalFlash} aria-hidden />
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

          {!detonationActive ? (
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

          {uiInteractive ? (
            <div
              className={styles.postHandoffScrollProbe}
              aria-hidden="true"
            >
              Scroll enabled
            </div>
          ) : null}

          {/* Mounted from the start so the flash reveals real UI, not an empty wash. */}
          <div
            ref={brightStageRef}
            className={styles.brightStage}
            tabIndex={-1}
          >
            <ProjectShowcase />
          </div>
        </section>
      </div>
    </main>
  )
}
