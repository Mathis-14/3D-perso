'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { preloadImage } from '@/components/showroomPrefetch'
import { mantraSurfaces } from './mantraContent'
import styles from './MantraCaseStudy.module.css'

export function MantraShowcase() {
  const [activeId, setActiveId] = useState(mantraSurfaces[0]!.id)
  const surface = mantraSurfaces.find((s) => s.id === activeId) ?? mantraSurfaces[0]!
  const imageAspect = surface.imageHeight > surface.imageWidth ? 'portrait' : 'landscape'

  useEffect(() => {
    for (const item of mantraSurfaces) {
      void preloadImage(item.image)
    }
  }, [])

  return (
    <div className={styles.showcase} role="region" aria-label="Mantra pipeline surfaces">
      <div className={styles.tabBar} role="tablist" aria-label="Mantra pipeline steps">
        {mantraSurfaces.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === activeId}
            className={styles.tab}
            data-active={tab.id === activeId ? 'true' : 'false'}
            onClick={() => setActiveId(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className={styles.browserFrame}>
        <div className={styles.browserChrome}>
          <div className={styles.browserDots} aria-hidden>
            <span />
            <span />
            <span />
          </div>
          <span className={styles.browserWordmark}>MANTRA</span>
          <span className={styles.routePill}>{surface.step}</span>
          <span className={styles.chromeSpacer} aria-hidden />
        </div>

        <div
          className={styles.screenshotStage}
          data-aspect={imageAspect}
          data-surface={surface.id}
        >
          <Image
            key={surface.image}
            src={surface.image}
            alt={`Mantra ${surface.label}`}
            width={surface.imageWidth}
            height={surface.imageHeight}
            className={styles.screenshot}
            data-aspect={imageAspect}
            data-surface={surface.id}
            unoptimized
            priority={surface.id === 'landing'}
          />
        </div>
      </div>
    </div>
  )
}
