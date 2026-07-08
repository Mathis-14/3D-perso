'use client'

import { CviVolSurfacePlot } from './CviVolSurfacePlot'
import styles from './CviCaseStudy.module.css'

export function CviDesktop() {
  return (
    <div className={styles.desktop}>
      <div className={styles.desktopGrid} aria-hidden />
      <div className={styles.desktopGlow} aria-hidden />

      <div className={styles.desktopStage}>
        <CviVolSurfacePlot />
      </div>

      <footer className={styles.statusBar}>
        <span className={styles.statusLabel}>CVI_LAB</span>
        <span className={styles.statusHint}>Auto-orbit · drag to explore · scroll to zoom</span>
        <span className={styles.statusMeta} suppressHydrationWarning>
          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </footer>
    </div>
  )
}
