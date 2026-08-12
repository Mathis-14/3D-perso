'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { PlotParams } from 'react-plotly.js'
import Plotly from 'plotly.js-gl3d-dist-min'
import createPlotlyComponent from 'react-plotly.js/factory'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { surfaceAxisRanges } from './decodePlotlyBinary'

const Plot = createPlotlyComponent(Plotly)

/** Bump when layout/camera/orbit defaults change — forces Plotly.react remount. */
const UI_REVISION = 'cvi-surface-v34'

/** Inset leaves room for colorbar (margin.r) without shifting mesh off-center. */
const SCENE_DOMAIN = { x: [0.06, 0.86] as [number, number], y: [0.08, 0.92] as [number, number] }
/** Oblique 3/4 on normalized coords — moneyness × DTE face with IV height. */
const LANDING_EYE = { x: 1.2, y: -1.2, z: 1.2 }
/** Orbit must start on this azimuth or the first RAF snaps away from LANDING_EYE. */
const LANDING_AZ = Math.atan2(LANDING_EYE.y, LANDING_EYE.x)
const CAMERA_CENTER = { x: 0, y: 0, z: 0 }
const CAMERA_UP = { x: 0, y: 0, z: 1 }

const PLOT_CONFIG: Partial<PlotParams['config']> = {
  displayModeBar: false,
  responsive: true,
  scrollZoom: false,
  doubleClick: false,
}

const REVEAL_MIN_COVER_MS = 220
const ORBIT_PERIOD_MS = 24_000
const ORBIT_SWING = 0.16 * Math.PI

type Eye = { x: number; y: number; z: number }
type AxisRange = [number, number]
type SceneRanges = { x: AxisRange; y: AxisRange; z: AxisRange }

type PlotlyGraphDiv = HTMLElement & {
  _fullLayout?: {
    scene?: {
      xaxis?: { range?: number[] }
      yaxis?: { range?: number[] }
      zaxis?: { range?: number[] }
      _scene?: {
        glplot?: {
          camera: {
            eye: Eye
            center: Eye
            up: Eye
          }
          redraw: () => void
        }
        render: () => void
      }
    }
  }
}

function axisLayout(range: AxisRange) {
  return {
    title: { text: '' },
    showticklabels: false,
    showgrid: true,
    gridcolor: 'rgba(255,255,255,0.06)',
    zeroline: false,
    /** Locked — autorange second-pass was the zoom/clip flash after cover lift. */
    autorange: false as const,
    range,
    fixedrange: true,
  }
}

function buildOrbitLayout(ranges: SceneRanges): Partial<PlotParams['layout']> {
  return {
    autosize: true,
    paper_bgcolor: 'rgba(0,0,0,0)',
    plot_bgcolor: 'rgba(0,0,0,0)',
    margin: { l: 0, r: 56, t: 0, b: 0, pad: 0 },
    uirevision: UI_REVISION,
    scene: {
      bgcolor: '#0a0a0c',
      domain: SCENE_DOMAIN,
      aspectmode: 'data',
      xaxis: axisLayout(ranges.x),
      yaxis: axisLayout(ranges.y),
      zaxis: axisLayout(ranges.z),
      camera: {
        eye: LANDING_EYE,
        center: CAMERA_CENTER,
        up: CAMERA_UP,
      },
    },
  }
}

function orbitEye(t: number, radius: number, height: number): Eye {
  const phase = (t / ORBIT_PERIOD_MS) * Math.PI * 2
  const swing = Math.sin(phase) * ORBIT_SWING
  const az = LANDING_AZ + swing
  return {
    x: radius * Math.cos(az),
    y: radius * Math.sin(az),
    z: height,
  }
}

/** Resize + lock landing camera — Plotly GL often boots at wrong size/eye before layout settles. */
function settleLandingCamera(gd: PlotlyGraphDiv) {
  Plotly.Plots.resize(gd)
  applyGlplotEye(gd, LANDING_EYE)
}

function applyGlplotEye(gd: PlotlyGraphDiv, eye: Eye) {
  const glplot = gd._fullLayout?.scene?._scene?.glplot
  if (!glplot?.camera) return false

  glplot.camera.eye.x = eye.x
  glplot.camera.eye.y = eye.y
  glplot.camera.eye.z = eye.z
  glplot.camera.center.x = 0
  glplot.camera.center.y = 0
  glplot.camera.center.z = 0
  glplot.camera.up.x = 0
  glplot.camera.up.y = 0
  glplot.camera.up.z = 1

  const inner = gd._fullLayout?.scene?._scene
  if (inner?.render) inner.render()
  else glplot.redraw()

  return true
}

type CviPlotlySurfaceProps = {
  data: PlotParams['data']
  isVisible?: boolean
  onReady?: () => void
  className?: string
  style?: CSSProperties
}

export function CviPlotlySurface({
  data,
  isVisible = true,
  onReady,
  className,
  style,
}: CviPlotlySurfaceProps) {
  const reduced = useReducedMotion()
  const graphDivRef = useRef<PlotlyGraphDiv | null>(null)
  const rafRef = useRef<number | null>(null)
  const orbitStartRef = useRef<number | null>(null)
  const pausedRef = useRef(false)
  const initializedRef = useRef(false)
  const coverStartRef = useRef(performance.now())
  const revealTimeoutRef = useRef<number | null>(null)
  const [isReady, setIsReady] = useState(false)

  const ranges = useMemo(
    () => surfaceAxisRanges((data ?? []) as Record<string, unknown>[]),
    [data],
  )
  const orbitLayout = useMemo(() => buildOrbitLayout(ranges), [ranges])
  /** Pin colorbar geometry so Plotly's measure pass doesn't reflow the scene after first paint. */
  const plotData = useMemo(() => {
    const traces = (data ?? []) as Record<string, unknown>[]
    return traces.map((trace) => {
      if (trace.type !== 'surface') return trace
      const prior =
        typeof trace.colorbar === 'object' && trace.colorbar !== null
          ? (trace.colorbar as Record<string, unknown>)
          : {}
      return {
        ...trace,
        colorbar: {
          ...prior,
          x: 1.02,
          y: 0.5,
          len: 0.78,
          thickness: 14,
          outlinewidth: 0,
          yanchor: 'middle',
        },
      }
    }) as PlotParams['data']
  }, [data])
  const orbitRadius = Math.hypot(LANDING_EYE.x, LANDING_EYE.y)
  const orbitHeight = LANDING_EYE.z

  const stopOrbit = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    orbitStartRef.current = null
  }, [])

  const startOrbit = useCallback(() => {
    if (reduced || pausedRef.current || !isVisible) return
    const gd = graphDivRef.current
    if (!gd) return

    stopOrbit()
    orbitStartRef.current = performance.now()

    const tick = (now: number) => {
      if (pausedRef.current || !graphDivRef.current || !isVisible) return
      const start = orbitStartRef.current ?? now
      applyGlplotEye(graphDivRef.current, orbitEye(now - start, orbitRadius, orbitHeight))
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
  }, [isVisible, orbitHeight, orbitRadius, reduced, stopOrbit])

  useEffect(() => {
    if (!isVisible) {
      stopOrbit()
      return
    }
    if (isReady && !reduced && !pausedRef.current) {
      startOrbit()
    }
  }, [isReady, isVisible, reduced, startOrbit, stopOrbit])

  const revealAndOrbit = useCallback(() => {
    const elapsed = performance.now() - coverStartRef.current
    const delay = Math.max(0, REVEAL_MIN_COVER_MS - elapsed)

    revealTimeoutRef.current = window.setTimeout(() => {
      revealTimeoutRef.current = null
      const gd = graphDivRef.current
      if (gd) settleLandingCamera(gd)
      setIsReady(true)
      onReady?.()
      if (!reduced) startOrbit()
    }, delay)
  }, [onReady, reduced, startOrbit])

  const onInitialized = useCallback(
    (_figure: unknown, graphDiv: Readonly<HTMLElement>) => {
      if (initializedRef.current) return
      initializedRef.current = true
      const gd = graphDiv as PlotlyGraphDiv
      graphDivRef.current = gd

      settleLandingCamera(gd)
      requestAnimationFrame(() => {
        settleLandingCamera(gd)
        requestAnimationFrame(() => {
          settleLandingCamera(gd)
          revealAndOrbit()
        })
      })
    },
    [revealAndOrbit],
  )

  const onUpdate = useCallback(
    (_figure: unknown, graphDiv: Readonly<HTMLElement>) => {
      const gd = graphDiv as PlotlyGraphDiv
      graphDivRef.current = gd
      // Keep landing eye locked until cover lifts — resizeHandler otherwise flashes a zoomed frame.
      if (!initializedRef.current || isReady) return
      applyGlplotEye(gd, LANDING_EYE)
    },
    [isReady],
  )

  const onHover = useCallback(() => {
    pausedRef.current = true
    stopOrbit()
  }, [stopOrbit])

  const onUnhover = useCallback(() => {
    pausedRef.current = false
    if (isReady && !reduced) startOrbit()
  }, [isReady, reduced, startOrbit])

  useEffect(() => {
    if (reduced) stopOrbit()
  }, [reduced, stopOrbit])

  useEffect(() => {
    return () => {
      if (revealTimeoutRef.current !== null) {
        clearTimeout(revealTimeoutRef.current)
        revealTimeoutRef.current = null
      }
      stopOrbit()
      initializedRef.current = false
      const gd = graphDivRef.current
      if (gd) {
        Plotly.purge(gd)
        graphDivRef.current = null
      }
    }
  }, [stopOrbit])

  return (
    <div className={className} style={{ ...style, position: 'relative' }} data-ready={isReady ? 'true' : 'false'}>
      <Plot
        data={plotData}
        layout={orbitLayout}
        config={PLOT_CONFIG}
        onInitialized={onInitialized}
        onUpdate={onUpdate}
        onHover={onHover}
        onUnhover={onUnhover}
        useResizeHandler
        style={{ width: '100%', height: '100%' }}
      />
      {!isReady ? (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: '#0a0a0c',
            zIndex: 2,
            pointerEvents: 'none',
          }}
        />
      ) : null}
    </div>
  )
}
