'use client'

import dynamic from 'next/dynamic'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useIntersectionGate } from '@/hooks/useIntersectionGate'
import { CVI_DESKTOP_HERO, type CviSurfacePayload } from './cviContent'
import { loadCviSurfacePayload } from './cviSurfaceLoader'
import { normalizeSurfaceForDisplay } from './decodePlotlyBinary'
import styles from './CviCaseStudy.module.css'

const CviPlotlySurface = dynamic(
  () => import('./CviPlotlySurface').then((mod) => mod.CviPlotlySurface),
  { ssr: false },
)

export function CviVolSurfacePlot() {
  const rootRef = useRef<HTMLDivElement>(null)
  const isVisible = useIntersectionGate(rootRef, 0.08)
  const [payload, setPayload] = useState<CviSurfacePayload | null>(null)
  const [plotReady, setPlotReady] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    void import('./CviPlotlySurface')

    void loadCviSurfacePayload()
      .then((data) => {
        if (!cancelled) setPayload(data)
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load surface data')
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  const plotData = useMemo(
    () => normalizeSurfaceForDisplay(payload?.plotly.data ?? []) as Record<string, unknown>[],
    [payload],
  )

  if (error) {
    return (
      <div className={styles.desktopPlotHost} ref={rootRef}>
        <div className={styles.desktopPlotPlaceholder} role="alert">
          {error}
        </div>
      </div>
    )
  }

  // Boot GL as soon as JSON is ready (even off-screen). Reveal only when visible + settled.
  const bootPlot = payload !== null
  const revealPlot = isVisible && plotReady

  return (
    <div ref={rootRef} className={styles.desktopPlotHost}>
      <div
        className={styles.desktopPlot}
        role="img"
        aria-label={CVI_DESKTOP_HERO.alt}
        data-generated-at={payload?.generatedAt}
        data-plot-ready={revealPlot ? 'true' : 'false'}
      >
        {bootPlot ? (
          <div
            className={styles.desktopPlotCanvas}
            style={{
              opacity: revealPlot ? 1 : 0,
              pointerEvents: revealPlot ? 'auto' : 'none',
            }}
            aria-hidden={!revealPlot}
          >
            <CviPlotlySurface
              data={plotData}
              isVisible={isVisible}
              onReady={() => setPlotReady(true)}
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        ) : null}

        <p className={styles.desktopPlotCaption} aria-hidden="true">
          <span>log-moneyness</span>
          <span aria-hidden="true">·</span>
          <span>days to expiry</span>
          <span aria-hidden="true">·</span>
          <span>implied vol (%)</span>
        </p>
      </div>
    </div>
  )
}
