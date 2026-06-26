'use client'

import Image from 'next/image'
import { CVI_DESKTOP_HERO } from './cviContent'
import styles from './CviCaseStudy.module.css'

export function CviDesktop() {
  return (
    <div className={styles.desktop}>
      <div className={styles.desktopGrid} aria-hidden />
      <div className={styles.desktopGlow} aria-hidden />

      <div className={styles.desktopStage}>
        <Image
          src={CVI_DESKTOP_HERO.image}
          alt={CVI_DESKTOP_HERO.alt}
          width={CVI_DESKTOP_HERO.width}
          height={CVI_DESKTOP_HERO.height}
          className={styles.desktopHero}
          unoptimized
          priority
        />
      </div>

      <footer className={styles.statusBar}>
        <span className={styles.statusLabel}>CVI_LAB</span>
        <span className={styles.statusHint}>Implied volatility surface · BTC options calibration</span>
        <span className={styles.statusMeta} suppressHydrationWarning>
          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </footer>
    </div>
  )
}
