'use client'

import { useEffect, useRef } from 'react'
import styles from './HeroCanvas.module.css'

export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return undefined
    }

    let cleanup: (() => void) | undefined
    let isMounted = true

    void import('@/three/createHeroExperience').then(({ createHeroExperience }) => {
      if (!isMounted) {
        return
      }

      cleanup = createHeroExperience(canvas)
    })

    return () => {
      isMounted = false
      cleanup?.()
    }
  }, [])

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
}
