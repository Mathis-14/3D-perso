'use client'

import { useEffect, useRef, useState } from 'react'
import styles from './HeroCanvas.module.css'

export type HeroExperienceFailureReason = 'import_failed' | 'init_failed'

interface HeroCanvasProps {
  hiddenByFlash?: boolean
  assetsRevealed?: boolean
  onAssetsReady?: () => void
  onExperienceError?: (reason: HeroExperienceFailureReason) => void
}

export function HeroCanvas({
  hiddenByFlash = false,
  assetsRevealed = false,
  onAssetsReady,
  onExperienceError
}: HeroCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [localAssetsReady, setLocalAssetsReady] = useState(false)
  const revealed = assetsRevealed || localAssetsReady

  useEffect(() => {
    const onReady = () => {
      setLocalAssetsReady(true)
      onAssetsReady?.()
    }
    window.addEventListener('hero:assets-ready', onReady)
    return () => window.removeEventListener('hero:assets-ready', onReady)
  }, [onAssetsReady])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return undefined
    }

    let cleanup: (() => void) | undefined
    let isMounted = true

    void import('@/three/createHeroExperience')
      .then(({ createHeroExperience }) => {
        if (!isMounted) {
          return
        }

        try {
          cleanup = createHeroExperience(canvas)
        } catch {
          onExperienceError?.('init_failed')
        }
      })
      .catch(() => {
        if (!isMounted) {
          return
        }

        onExperienceError?.('import_failed')
      })

    return () => {
      isMounted = false
      cleanup?.()
    }
  }, [onExperienceError])

  return (
    <canvas
      ref={canvasRef}
      className={styles.canvas}
      data-hidden-by-flash={hiddenByFlash}
      data-assets-ready={revealed}
      aria-hidden="true"
    />
  )
}
