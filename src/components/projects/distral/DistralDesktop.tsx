'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { preloadDistralPanelImages, preloadImage } from '@/components/showroomPrefetch'
import { DistralSceneImage } from './DistralSceneImage'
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

  const goPrev = useCallback(async () => {
    if (count === 0) return
    const nextIdx = (index - 1 + count) % count
    const target = scenes[nextIdx]
    if (target) await preloadImage(target.image)
    setIndex(nextIdx)
  }, [count, index, scenes])

  const goNext = useCallback(async () => {
    if (count === 0) return
    const nextIdx = (index + 1) % count
    const target = scenes[nextIdx]
    if (target) await preloadImage(target.image)
    setIndex(nextIdx)
  }, [count, index, scenes])

  const goTo = useCallback(
    async (nextIdx: number) => {
      const target = scenes[nextIdx]
      if (target) await preloadImage(target.image)
      setIndex(nextIdx)
    },
    [scenes],
  )

  useEffect(() => {
    if (count === 0) return
    const next = scenes[(index + 1) % count]
    const prev = scenes[(index - 1 + count) % count]
    if (next) void preloadImage(next.image)
    if (prev) void preloadImage(prev.image)
  }, [index, scenes, count])

  const scene = scenes[index]
  if (!scene || count === 0) return null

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
          <DistralSceneImage src={scene.image} alt={scene.title} />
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
              onClick={() => void goTo(i)}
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
  const [openingPanelId, setOpeningPanelId] = useState<string | null>(null)
  const openingRef = useRef(false)
  const openPanelsRef = useRef(openPanels)

  useEffect(() => {
    openPanelsRef.current = openPanels
  }, [openPanels])

  const warmPanelAssets = useCallback((panelId: string) => {
    void preloadDistralPanelImages(panelId)
  }, [])

  const openPanel = useCallback(async (panelId: string) => {
    if (openingRef.current || openPanelsRef.current.includes(panelId)) return

    const panel = getDistralPanel(panelId)
    if (panel?.kind === 'scenes' && panel.scenes && panel.scenes.length > 0) {
      openingRef.current = true
      setOpeningPanelId(panelId)
      await preloadDistralPanelImages(panelId)
      openingRef.current = false
      setOpeningPanelId(null)
    }

    setOpenPanels((prev) => (prev.includes(panelId) ? prev : [...prev, panelId]))
  }, [])

  const closePanel = useCallback((panelId: string) => {
    setOpenPanels((prev) => prev.filter((id) => id !== panelId))
  }, [])

  return (
    <div className={styles.desktop}>
      <div className={styles.desktopSky} aria-hidden />
      <div className={styles.desktopStripes} aria-hidden />

      <ul
        className={cn(styles.iconGrid, openPanels.length > 0 && styles.iconGridHidden)}
        aria-label="Desktop applications"
      >
        {distralDesktopIcons.map((icon) => (
          <li key={icon.id}>
            <button
              type="button"
              className={styles.desktopIcon}
              onClick={() => void openPanel(icon.panelId)}
              onMouseEnter={() => warmPanelAssets(icon.panelId)}
              onFocus={() => warmPanelAssets(icon.panelId)}
              aria-busy={openingPanelId === icon.panelId}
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
              className={panel.kind === 'scenes' ? styles.windowScenes : undefined}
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
