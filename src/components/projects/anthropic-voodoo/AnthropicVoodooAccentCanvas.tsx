'use client'

import { useEffect, useRef, type RefObject } from 'react'
import { PerspectiveCamera } from 'three'
import { createAnthropicVoodooAccentScene } from '@/three/scenes/anthropic-voodoo/createAnthropicVoodooAccentScene'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import styles from './AnthropicVoodooCaseStudy.module.css'

interface AnthropicVoodooAccentCanvasProps {
  rootRef: RefObject<HTMLElement | null>
}

export function AnthropicVoodooAccentCanvas({ rootRef }: AnthropicVoodooAccentCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced) return
    const canvas = canvasRef.current
    const root = rootRef.current
    if (!canvas || !root) return

    let active = false
    let cleanup: (() => void) | undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !active) {
          active = true
          const camera = new PerspectiveCamera(50, 1, 0.1, 100)
          const accent = createAnthropicVoodooAccentScene(canvas, camera)
          cleanup = accent.dispose
        }
      },
      { threshold: 0.08 }
    )

    observer.observe(root)

    return () => {
      observer.disconnect()
      cleanup?.()
    }
  }, [reduced, rootRef])

  if (reduced) return null

  return <canvas ref={canvasRef} className={styles.accentCanvas} aria-hidden />
}
