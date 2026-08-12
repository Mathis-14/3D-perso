'use client'

import { useRef, type RefObject } from 'react'
import { createDistralAccentScene } from '@/three/scenes/distral/createDistralAccentScene'
import { useLazyAccentScene } from '@/hooks/useLazyAccentScene'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import styles from './DistralCaseStudy.module.css'

interface DistralAccentCanvasProps {
  rootRef: RefObject<HTMLElement | null>
}

export function DistralAccentCanvas({ rootRef }: DistralAccentCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()

  useLazyAccentScene(rootRef, canvasRef, createDistralAccentScene, { reduced })

  if (reduced) return null

  return <canvas ref={canvasRef} className={styles.accentCanvas} aria-hidden />
}
