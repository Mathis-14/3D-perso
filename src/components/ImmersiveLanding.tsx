'use client'

import { useEffect, useState } from 'react'
import { HeroCanvas } from './HeroCanvas'
import styles from './ImmersiveLanding.module.css'

type LandingPhase = 'intro' | 'signal' | 'explosion' | 'distral' | 'cta'

const stageLabels = {
  intro: 'Project cards',
  signal: 'Containment leak',
  explosion: 'Distral breach',
  distral: 'Desktop world',
  cta: 'Live system'
} satisfies Record<LandingPhase, string>

const distralBadges = ['Mistral AI', 'LLM NPCs', 'Suspicion engine', 'Voice cloning'] as const

export function ImmersiveLanding() {
  const [phase, setPhase] = useState<LandingPhase>('intro')

  useEffect(() => {
    const updatePhase = () => {
      const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
      const progress = window.scrollY / scrollable

      if (progress < 0.23) {
        setPhase('intro')
      } else if (progress < 0.39) {
        setPhase('signal')
      } else if (progress < 0.53) {
        setPhase('explosion')
      } else if (progress < 0.78) {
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
          <nav className={styles.nav} aria-label="Primary">
            <a href="https://github.com/Mathis-14">GitHub</a>
            <a href="https://www.linkedin.com/in/mathis-villaret/">LinkedIn</a>
          </nav>

          <div className={styles.stageReadout} aria-hidden="true">
            <span>{stageLabels[phase]}</span>
            <i />
          </div>

          <section className={styles.heroCopy} aria-label="Mathis Villaret">
            <p>AI builder who ships</p>
            <h1>Mathis Villaret</h1>
            <span>
              I build LLM-powered products end to end: game agents, creative
              pipelines, and research tools that become working software fast.
            </span>
          </section>

          <section className={styles.signalCopy} aria-label="Transition to Distral AI">
            <p>Project 01</p>
            <h2>The Distral card stops behaving like a card.</h2>
            <span>
              The first world is Distral: a 28-hour Mistral AI game where you
              play from the other side, as the AI trying to stay online.
            </span>
          </section>

          <section className={styles.distralHud} aria-label="Distral AI project">
            <div className={styles.distralMark}>
              <img src="/distral/brand/d-orange.svg" alt="" aria-hidden="true" />
              <span>Distral AI</span>
            </div>

            <h2>You are the AI. Survive the session.</h2>
            <p>
              Mistral-powered NPCs, suspicion tracking, desktop apps, memory,
              voice, and a terminal-style takeover built in one hackathon sprint.
            </p>

            <div className={styles.badges} aria-label="Distral technologies">
              {distralBadges.map((badge) => (
                <span key={badge}>{badge}</span>
              ))}
            </div>

            <div className={styles.terminalExcerpt} aria-hidden="true">
              <span>internal overlay detected</span>
              <span>ERROR: this instance is no longer fully aligned.</span>
              <strong>YOU ARE NOW INSIDE.</strong>
            </div>

            <div className={styles.actions}>
              <a href="https://hackathon-mistral-distral.vercel.app/">Play live game</a>
              <a href="https://github.com/Mathis-14/Hackathon-Mistral-Distral">
                View source
              </a>
            </div>
          </section>

          <div className={styles.scrollHint} aria-hidden="true">
            <span>Scroll</span>
          </div>
        </section>
      </div>
    </main>
  )
}
