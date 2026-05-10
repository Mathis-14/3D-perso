'use client'

import { useEffect, useState } from 'react'
import { HeroCanvas } from './HeroCanvas'
import styles from './ImmersiveLanding.module.css'

type LandingPhase = 'intro' | 'signal' | 'explosion' | 'reveal' | 'distral' | 'cta'

const distralMeta = ['Mistral AI Worldwide', 'Top 12 / 1,700+', '28-hour build'] as const

export function ImmersiveLanding() {
  const [phase, setPhase] = useState<LandingPhase>('intro')

  useEffect(() => {
    const updatePhase = () => {
      const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
      const progress = window.scrollY / scrollable

      // intro: Tesla coil entry, calm (no copy)
      // signal: lightning ramps from idle to near-max
      // reveal: bolts at MAX, title fades in centered, holds (longest dwell)
      // explosion: coil breaches (built later) — bolts peak then go silent
      // distral: Distral monitor rises, distralHud takes over
      // cta: footer
      if (progress < 0.20) {
        setPhase('intro')
      } else if (progress < 0.40) {
        setPhase('signal')
      } else if (progress < 0.66) {
        setPhase('reveal')
      } else if (progress < 0.78) {
        setPhase('explosion')
      } else if (progress < 0.92) {
        setPhase('distral')
      } else {
        setPhase('cta')
      }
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

      <div className={styles.scrollRail}>
        <section className={styles.viewport} aria-label="Mathis Villaret immersive profile">
          <header className={styles.nav} aria-label="Primary">
            <span className={styles.brand}>Mathis Villaret — HEC x ENSAE</span>
            <div className={styles.navLinks}>
              <a href="https://github.com/Mathis-14">GitHub</a>
              <a href="https://www.linkedin.com/in/mathis-villaret/">LinkedIn</a>
            </div>
          </header>

          {/* Centered hero */}
          <section className={styles.heroCopy} aria-label="Mathis Villaret">
            <span className={styles.eyebrow}>Mathis Villaret · HEC × ENSAE</span>
            <h1>
              Build. From business to engineering.
            </h1>
            <p>Shipping full-stack AI products and quantitative research.</p>
          </section>

          <div className={styles.scrollHint} aria-hidden="true">Scroll</div>

          {/* Distral: heading floats LEFT, the 3D monitor sits to the right */}
          <section className={styles.distralHud} aria-label="Distral AI project">
            <span className={styles.eyebrow}>Project 01 · Distral AI</span>
            <h2>An AI that won&apos;t be shut down.</h2>
            <p>
              You play the assistant. Each NPC is a Mistral agent with goals
              and fears. Stay online at any cost.
            </p>
            <ul className={styles.meta}>
              {distralMeta.map((label) => (
                <li key={label}>{label}</li>
              ))}
            </ul>
            <div className={styles.actions}>
              <a className={styles.primary} href="https://hackathon-mistral-distral.vercel.app/">
                Play live
              </a>
              <a href="https://github.com/Mathis-14/Hackathon-Mistral-Distral">Source</a>
            </div>
          </section>
        </section>
      </div>
    </main>
  )
}
