'use client'

import { useRef, type RefObject } from 'react'
import { createOpenAlphaAccentScene } from '@/three/scenes/openalpha/createOpenAlphaAccentScene'
import { useLazyAccentScene } from '@/hooks/useLazyAccentScene'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import styles from './OpenAlphaCaseStudy.module.css'

interface OpenAlphaAccentCanvasProps {
  rootRef: RefObject<HTMLElement | null>
}

export function OpenAlphaAccentCanvas({ rootRef }: OpenAlphaAccentCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()

  useLazyAccentScene(rootRef, canvasRef, createOpenAlphaAccentScene, { reduced })

  if (reduced) return null

  return <canvas ref={canvasRef} className={styles.accentCanvas} aria-hidden />
}
