'use client'

import { useCallback, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  distralDesktopIcons,
  getDistralPanel,
  type DistralPanel,
  type DistralScene
} from './distralContent'
import { DistralWindow } from './DistralWindow'
import styles from './DistralCaseStudy.module.css'

function ScenePanel({ scenes }: { scenes: DistralScene[] }) {
  const [index, setIndex] = useState(0)
  const count = scenes.length
  const scene = scenes[index]
  if (!scene || count === 0) return null

  const goPrev = useCallback(() => {
    setIndex((i) => (i - 1 + count) % count)
  }, [count])

  const goNext = useCallback(() => {
    setIndex((i) => (i + 1) % count)
  }, [count])

  return (
    <div className={styles.sceneCarousel}>
      <div className={styles.sceneCarouselStage}>
        {count > 1 ? (
          <button
            type="button"
            className={styles.sceneNavBtn}
            onClick={goPrev}
            aria-label="Previous screenshot"
          >
            <ChevronLeft className="size-4" strokeWidth={2.5} />
          </button>
        ) : null}

        <figure className={styles.sceneCard}>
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

        {count > 1 ? (
          <button
            type="button"
            className={styles.sceneNavBtn}
            onClick={goNext}
            aria-label="Next screenshot"
          >
            <ChevronRight className="size-4" strokeWidth={2.5} />
          </button>
        ) : null}
      </div>

      {count > 1 ? (
        <div className={styles.sceneDots} role="tablist" aria-label="Desktop screenshots">
          {scenes.map((item, i) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              className={styles.sceneDot}
              aria-label={`Show ${item.title}`}
              aria-selected={i === index}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      ) : null}
    </div>
  )
}

function PanelContent({ panel }: { panel: DistralPanel }) {
  switch (panel.kind) {
    case 'scenes':
      return panel.scenes ? <ScenePanel scenes={panel.scenes} /> : null
    case 'npcs':
      return (
        <>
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
          {panel.body?.map((line) => (
            <p key={line} className={styles.telemetryCopy}>
              {line}
            </p>
          ))}
        </>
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
