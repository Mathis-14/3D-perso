'use client'

import dynamic from 'next/dynamic'
import { useEffect, useMemo, useState } from 'react'
import { CVI_DESKTOP_HERO, CVI_SURFACE_DATA_URL, type CviSurfacePayload } from './cviContent'
import { normalizeSurfaceForDisplay } from './decodePlotlyBinary'
import styles from './CviCaseStudy.module.css'

const CviPlotlySurface = dynamic(
  () => import('./CviPlotlySurface').then((mod) => mod.CviPlotlySurface),
  { ssr: false },
)

export function CviVolSurfacePlot() {
  const [payload, setPayload] = useState<CviSurfacePayload | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    void fetch(CVI_SURFACE_DATA_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load surface data (${res.status})`)
        return res.json() as Promise<CviSurfacePayload>
      })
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
      <div className={styles.desktopPlotPlaceholder} role="alert">
        {error}
      </div>
    )
  }

  if (!payload) {
    return (
      <div className={styles.desktopPlotPlaceholder} role="status" aria-live="polite">
        Loading interactive surface…
      </div>
    )
  }

  return (
    <div
      className={styles.desktopPlot}
      role="img"
      aria-label={CVI_DESKTOP_HERO.alt}
      data-generated-at={payload.generatedAt}
    >
      <CviPlotlySurface data={plotData} className={styles.desktopPlotCanvas} />
      <p className={styles.desktopPlotCaption} aria-hidden="true">
        <span>log-moneyness</span>
        <span aria-hidden="true">·</span>
        <span>days to expiry</span>
        <span aria-hidden="true">·</span>
        <span>implied vol (%)</span>
      </p>
    </div>
  )
}
