'use client'

import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import styles from './OpenAlphaCaseStudy.module.css'

interface OpenAlphaWindowProps {
  title: string
  zIndex: number
  onClose: () => void
  children: ReactNode
}

export function OpenAlphaWindow({ title, zIndex, onClose, children }: OpenAlphaWindowProps) {
  return (
    <div className={styles.window} style={{ zIndex }} role="dialog" aria-label={title}>
      <div className={styles.windowTitleBar}>
        <span className={styles.windowTitle}>{title}</span>
        <button type="button" className={styles.windowClose} onClick={onClose} aria-label={`Close ${title}`}>
          <X className="size-3.5" strokeWidth={2.5} />
        </button>
      </div>
      <div className={styles.windowBody}>{children}</div>
    </div>
  )
}
