'use client'

import { useRef, type RefObject } from 'react'
import { createCviAccentScene } from '@/three/scenes/cvi/createCviAccentScene'
import { useLazyAccentScene } from '@/hooks/useLazyAccentScene'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import styles from './CviCaseStudy.module.css'

interface CviAccentCanvasProps {
  rootRef: RefObject<HTMLElement | null>
}

export function CviAccentCanvas({ rootRef }: CviAccentCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()

  useLazyAccentScene(rootRef, canvasRef, createCviAccentScene, { reduced })

  if (reduced) return null

  return <canvas ref={canvasRef} className={styles.accentCanvas} aria-hidden />
}
