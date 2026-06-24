'use client'

import { useCallback, useState } from 'react'
import Image from 'next/image'
import {
  getOpenAlphaPanel,
  openalphaDesktopIcons,
  type OpenAlphaPanel
} from './openalphaContent'
import { OpenAlphaWindow } from './OpenAlphaWindow'
import styles from './OpenAlphaCaseStudy.module.css'

function PanelContent({ panel }: { panel: OpenAlphaPanel }) {
  switch (panel.kind) {
    case 'dashboard':
      return (
        <div className={styles.screenshotGrid}>
          {panel.screenshots?.map((shot) => (
            <figure key={shot.id} className={styles.screenshotCard}>
              <div className={styles.screenshotWrap}>
                <Image
                  src={shot.image}
                  alt={shot.title}
                  width={640}
                  height={360}
                  className={styles.screenshotImage}
                  unoptimized
                />
              </div>
              <figcaption>
                <strong>{shot.title}</strong>
                <p>{shot.caption}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      )
    case 'chat':
      return (
        <ul className={styles.chatList}>
          {panel.messages?.map((msg, i) => (
            <li
              key={`${msg.from}-${i}`}
              className={styles.chatRow}
              data-from={msg.from === 'You' ? 'user' : msg.from === 'System' ? 'system' : 'agent'}
            >
              <div className={styles.chatMeta}>
                <span>{msg.from}</span>
                <time>{msg.time}</time>
              </div>
              <p>{msg.text}</p>
            </li>
          ))}
        </ul>
      )
    case 'quant':
      return (
        <div className={styles.quantPanel}>
          {panel.heroImage && (
            <div className={styles.quantHeroWrap}>
              <Image
                src={panel.heroImage}
                alt="Quant workspace"
                width={640}
                height={360}
                className={styles.quantHero}
                unoptimized
              />
            </div>
          )}
          <dl className={styles.statGrid}>
            {panel.stats?.map((stat) => (
              <div key={stat.label} className={styles.statItem}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
          {panel.body?.map((line) => (
            <p key={line} className={styles.quantCopy}>
              {line}
            </p>
          ))}
        </div>
      )
    case 'feeds':
      return (
        <ul className={styles.feedList}>
          {panel.feeds?.map((feed) => (
            <li key={feed.id} className={styles.feedRow}>
              <Image
                src={feed.icon}
                alt=""
                width={32}
                height={32}
                className={styles.feedIcon}
                unoptimized
              />
              <div>
                <strong>{feed.name}</strong>
                <span className={styles.feedCategory}>{feed.category}</span>
                <p>{feed.blurb}</p>
              </div>
            </li>
          ))}
        </ul>
      )
    case 'about':
      return (
        <div className={styles.aboutPanel}>
          <Image
            src="/projects/openalpha/brand/openalpha-logo.svg"
            alt=""
            width={48}
            height={48}
            className={styles.aboutLogo}
          />
          {panel.body?.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      )
    default:
      return null
  }
}

export function OpenAlphaDesktop() {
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

      <ul className={styles.iconGrid} aria-label="Workspace applications">
        {openalphaDesktopIcons.map((icon) => (
          <li key={icon.id}>
            <button
              type="button"
              className={styles.desktopIcon}
              onClick={() => openPanel(icon.panelId)}
              aria-label={`Open ${icon.label}`}
            >
              <Image src={icon.iconSrc} alt="" width={28} height={28} className={styles.iconImage} />
              <span>{icon.label}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className={styles.windowStack} aria-live="polite">
        {openPanels.map((panelId, index) => {
          const panel = getOpenAlphaPanel(panelId)
          if (!panel) return null
          return (
            <OpenAlphaWindow
              key={panel.id}
              title={panel.title}
              zIndex={20 + index}
              onClose={() => closePanel(panel.id)}
            >
              <PanelContent panel={panel} />
            </OpenAlphaWindow>
          )
        })}
      </div>

      <footer className={styles.statusBar}>
        <span className={styles.statusBrand}>OPENALPHA</span>
        <span className={styles.statusHint}>
          {openPanels.length === 0
            ? 'Select a module to explore'
            : `${openPanels.length} panel${openPanels.length > 1 ? 's' : ''} active`}
        </span>
        <span className={styles.statusClock} suppressHydrationWarning>
          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </footer>
    </div>
  )
}
