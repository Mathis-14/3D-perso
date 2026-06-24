'use client'

import { useCallback, useState } from 'react'
import Image from 'next/image'
import { cviDesktopIcons, cviPanels, getCviPanel, type CviPanel } from './cviContent'
import { CviWindow } from './CviWindow'
import styles from './CviCaseStudy.module.css'

function PlotGrid({ plots }: { plots: NonNullable<CviPanel['plots']> }) {
  return (
    <div className={styles.plotGrid}>
      {plots.map((plot) => (
        <figure key={plot.id} className={styles.plotCard}>
          <div className={styles.plotImageWrap}>
            <Image
              src={plot.image}
              alt={plot.title}
              width={640}
              height={400}
              className={styles.plotImage}
              unoptimized
            />
          </div>
          <figcaption>
            <strong>{plot.title}</strong>
            <p>{plot.caption}</p>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}

function PanelContent({ panel }: { panel: CviPanel }) {
  switch (panel.kind) {
    case 'surface-model':
    case 'btc-plot':
      return panel.plots ? <PlotGrid plots={panel.plots} /> : null
    case 'calibration':
      return (
        <div className={styles.calibration}>
          <dl className={styles.statGrid}>
            {panel.stats?.map((stat) => (
              <div key={stat.label} className={styles.statItem}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
          {panel.body?.map((line) => (
            <p key={line} className={styles.bodyCopy}>
              {line}
            </p>
          ))}
        </div>
      )
    case 'method':
      return (
        <ul className={styles.methodList}>
          {panel.bullets?.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      )
    case 'about':
      return (
        <div className={styles.aboutPanel}>
          <span className={styles.aboutBadge} aria-hidden>
            CVI
          </span>
          {panel.body?.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      )
    default:
      return null
  }
}

export function CviDesktop() {
  const [openPanels, setOpenPanels] = useState<string[]>([])

  const openPanel = useCallback((panelId: string) => {
    setOpenPanels((prev) => (prev.includes(panelId) ? prev : [...prev, panelId]))
  }, [])

  const closePanel = useCallback((panelId: string) => {
    setOpenPanels((prev) => prev.filter((id) => id !== panelId))
  }, [])

  return (
    <div className={styles.desktop}>
      <div className={styles.desktopGrid} aria-hidden />
      <div className={styles.desktopGlow} aria-hidden />

      <ul className={styles.iconGrid} aria-label="Lab modules">
        {cviDesktopIcons.map((icon) => (
          <li key={icon.id}>
            <button
              type="button"
              className={styles.desktopIcon}
              onClick={() => openPanel(icon.panelId)}
              aria-label={`Open ${icon.label}`}
            >
              <Image src={icon.iconSrc} alt="" width={32} height={32} className={styles.iconImage} />
              <span>{icon.label}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className={styles.windowStack} aria-live="polite">
        {openPanels.map((panelId, index) => {
          const panel = getCviPanel(panelId)
          if (!panel) return null
          return (
            <CviWindow
              key={panel.id}
              title={panel.title}
              zIndex={20 + index}
              onClose={() => closePanel(panel.id)}
            >
              <PanelContent panel={panel} />
            </CviWindow>
          )
        })}
      </div>

      <footer className={styles.statusBar}>
        <span className={styles.statusLabel}>CVI_LAB</span>
        <span className={styles.statusHint}>
          {openPanels.length === 0
            ? 'Open a module to inspect calibration output'
            : `${openPanels.length} panel${openPanels.length > 1 ? 's' : ''} open · ${cviPanels.length} modules`}
        </span>
        <span className={styles.statusMeta} suppressHydrationWarning>
          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </footer>
    </div>
  )
}
