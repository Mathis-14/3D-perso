'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { preloadImage } from '@/components/showroomPrefetch'
import { openalphaSurfaces } from './openalphaContent'
import styles from './OpenAlphaCaseStudy.module.css'

export function OpenAlphaShowcase() {
  const [activeId, setActiveId] = useState(openalphaSurfaces[0]!.id)
  const [dashboardView, setDashboardView] = useState<'primary' | 'alt'>('primary')

  useEffect(() => {
    for (const item of openalphaSurfaces) {
      void preloadImage(item.image)
      if (item.altImage) void preloadImage(item.altImage)
    }
  }, [])

  const surface = openalphaSurfaces.find((s) => s.id === activeId) ?? openalphaSurfaces[0]!
  const showAltToggle = Boolean(surface.altImage && surface.altLabel)
  const usingAltImage = showAltToggle && dashboardView === 'alt' && surface.altImage
  const imageSrc = usingAltImage ? surface.altImage! : surface.image
  const imageWidth =
    usingAltImage && surface.altImageWidth != null ? surface.altImageWidth : surface.imageWidth
  const imageHeight =
    usingAltImage && surface.altImageHeight != null ? surface.altImageHeight : surface.imageHeight
  const imageAspect = imageHeight > imageWidth ? 'portrait' : 'landscape'

  const onTabChange = (id: string) => {
    setActiveId(id)
    setDashboardView('primary')
  }

  return (
    <div className={styles.showcase} role="region" aria-label="OpenAlpha product surfaces">
      <div className={styles.tabBar} role="tablist" aria-label="OpenAlpha routes">
        {openalphaSurfaces.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === activeId}
            className={styles.tab}
            data-accent={tab.accent}
            data-active={tab.id === activeId ? 'true' : 'false'}
            onClick={() => onTabChange(tab.id)}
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
          <Image
            src="/projects/openalpha/brand/openalpha-logo-light.svg"
            alt=""
            width={88}
            height={22}
            className={styles.browserLogo}
            unoptimized
          />
          <span className={styles.routePill}>{surface.route}</span>
          {showAltToggle ? (
            <div className={styles.viewToggle} role="group" aria-label="Dashboard view">
              <button
                type="button"
                className={styles.viewToggleBtn}
                data-active={dashboardView === 'primary' ? 'true' : 'false'}
                onClick={() => setDashboardView('primary')}
              >
                Stock
              </button>
              <button
                type="button"
                className={styles.viewToggleBtn}
                data-active={dashboardView === 'alt' ? 'true' : 'false'}
                onClick={() => setDashboardView('alt')}
              >
                {surface.altLabel}
              </button>
            </div>
          ) : (
            <span className={styles.chromeSpacer} aria-hidden />
          )}
        </div>

        <div className={styles.screenshotStage} data-aspect={imageAspect}>
          <Image
            key={imageSrc}
            src={imageSrc}
            alt={`OpenAlpha ${surface.label}`}
            width={imageWidth}
            height={imageHeight}
            className={styles.screenshot}
            data-aspect={imageAspect}
            unoptimized
            priority={surface.id === 'landing'}
          />
        </div>
      </div>
    </div>
  )
}
