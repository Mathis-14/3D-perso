'use client'

import { useCallback, useState } from 'react'
import Image from 'next/image'
import {
  distralDesktopIcons,
  distralPanels,
  getDistralPanel,
  type DistralPanel
} from './distralContent'
import { DistralWindow } from './DistralWindow'
import styles from './DistralCaseStudy.module.css'

function PanelContent({ panel }: { panel: DistralPanel }) {
  switch (panel.kind) {
    case 'scenes':
      return (
        <div className={styles.sceneGrid}>
          {panel.scenes?.map((scene) => (
            <figure key={scene.id} className={styles.sceneCard}>
              <div className={styles.sceneImageWrap}>
                <Image
                  src={scene.image}
                  alt={scene.title}
                  width={640}
                  height={360}
                  className={styles.sceneImage}
                  unoptimized
                />
              </div>
              <figcaption>
                <strong>{scene.title}</strong>
                <p>{scene.caption}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      )
    case 'npcs':
      return (
        <ul className={styles.npcList}>
          {panel.npcs?.map((npc) => (
            <li key={npc.id} className={styles.npcRow}>
              <Image
                src={npc.image}
                alt=""
                width={64}
                height={64}
                className={styles.npcAvatar}
                unoptimized
              />
              <div>
                <strong>{npc.name}</strong>
                <span className={styles.npcRole}>{npc.role}</span>
                <p>{npc.blurb}</p>
              </div>
            </li>
          ))}
        </ul>
      )
    case 'messages':
      return (
        <ul className={styles.messageList}>
          {panel.messages?.map((msg, i) => (
            <li key={`${msg.from}-${i}`} className={styles.messageRow}>
              <div className={styles.messageMeta}>
                <span>{msg.from}</span>
                <time>{msg.time}</time>
              </div>
              <p>{msg.text}</p>
            </li>
          ))}
        </ul>
      )
    case 'telemetry':
      return (
        <div className={styles.telemetry}>
          <dl className={styles.statGrid}>
            {panel.stats?.map((stat) => (
              <div key={stat.label} className={styles.statItem}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
          {panel.body?.map((line) => (
            <p key={line} className={styles.telemetryCopy}>
              {line}
            </p>
          ))}
        </div>
      )
    case 'about':
      return (
        <div className={styles.aboutPanel}>
          <Image
            src="/distral/brand/d-boxed-orange.svg"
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

export function DistralDesktop() {
  const [openPanels, setOpenPanels] = useState<string[]>([])

  const openPanel = useCallback((panelId: string) => {
    setOpenPanels((prev) => (prev.includes(panelId) ? prev : [...prev, panelId]))
  }, [])

  const closePanel = useCallback((panelId: string) => {
    setOpenPanels((prev) => prev.filter((id) => id !== panelId))
  }, [])

  return (
    <div className={styles.desktop}>
      <div className={styles.desktopSky} aria-hidden />
      <div className={styles.desktopStripes} aria-hidden />

      <ul className={styles.iconGrid} aria-label="Desktop applications">
        {distralDesktopIcons.map((icon) => (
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
          const panel = getDistralPanel(panelId)
          if (!panel) return null
          return (
            <DistralWindow
              key={panel.id}
              title={panel.title}
              zIndex={20 + index}
              onClose={() => closePanel(panel.id)}
            >
              <PanelContent panel={panel} />
            </DistralWindow>
          )
        })}
      </div>

      <footer className={styles.taskbar}>
        <span className={styles.taskbarStart}>DISTRAL_OS</span>
        <span className={styles.taskbarHint}>
          {openPanels.length === 0
            ? 'Click an icon to explore'
            : `${openPanels.length} window${openPanels.length > 1 ? 's' : ''} open`}
        </span>
        <span className={styles.taskbarClock} suppressHydrationWarning>
          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </footer>
    </div>
  )
}
