'use client'

import { useEffect, useState } from 'react'
import { HeroCanvas } from './HeroCanvas'
import { ProjectShowcase } from './projects/ProjectShowcase'
import styles from './ImmersiveLanding.module.css'

type LandingPhase = 'intro' | 'signal' | 'reveal' | 'explosion' | 'bright' | 'cta'

export function ImmersiveLanding() {
  const [phase, setPhase] = useState<LandingPhase>('intro')

  useEffect(() => {
    const updatePhase = () => {
      const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
      const progress = window.scrollY / scrollable

      // intro: Tesla coil entry, calm (no copy)
      // signal: lightning ramps from idle to near-max
      // reveal: title held centered, bolts at max
      // explosion: coil breaches, detonation flash fires
      // bright: canvas fades to white, project showcase takes over
      // cta: footer band
      if (progress < 0.18) setPhase('intro')
      else if (progress < 0.36) setPhase('signal')
      else if (progress < 0.6) setPhase('reveal')
      else if (progress < 0.72) setPhase('explosion')
      else if (progress < 0.95) setPhase('bright')
      else setPhase('cta')
    }

    updatePhase()
    window.addEventListener('scroll', updatePhase, { passive: true })
    window.addEventListener('resize', updatePhase)

    return () => {
      window.removeEventListener('scroll', updatePhase)
      window.removeEventListener('resize', updatePhase)
    }
  }, [])

  return (
    <main className={styles.page} data-phase={phase}>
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

          <div className={styles.scrollHint} aria-hidden="true">
            Scroll
          </div>

          {/* Bright project showcase — only visible/interactive during 'bright' and 'cta'. */}
          <div className={styles.brightStage}>
            <ProjectShowcase />
          </div>
        </section>
      </div>
    </main>
  )
}
