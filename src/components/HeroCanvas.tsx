'use client'

import { useEffect, useRef } from 'react'
import styles from './HeroCanvas.module.css'

export type HeroExperienceFailureReason = 'import_failed' | 'init_failed'

interface HeroCanvasProps {
  hiddenByFlash?: boolean
  onExperienceError?: (reason: HeroExperienceFailureReason) => void
}

export function HeroCanvas({ hiddenByFlash = false, onExperienceError }: HeroCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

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
      aria-hidden="true"
    />
  )
}
