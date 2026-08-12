'use client'

import { useRef, type RefObject } from 'react'
import { createAnthropicVoodooAccentScene } from '@/three/scenes/anthropic-voodoo/createAnthropicVoodooAccentScene'
import { useLazyAccentScene } from '@/hooks/useLazyAccentScene'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import styles from './AnthropicVoodooCaseStudy.module.css'

interface AnthropicVoodooAccentCanvasProps {
  rootRef: RefObject<HTMLElement | null>
}

export function AnthropicVoodooAccentCanvas({ rootRef }: AnthropicVoodooAccentCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()

  useLazyAccentScene(rootRef, canvasRef, createAnthropicVoodooAccentScene, { reduced })

  if (reduced) return null

  return <canvas ref={canvasRef} className={styles.accentCanvas} aria-hidden />
}
