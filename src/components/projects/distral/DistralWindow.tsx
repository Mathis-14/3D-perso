'use client'

import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import styles from './DistralCaseStudy.module.css'

interface DistralWindowProps {
  title: string
  zIndex: number
  onClose: () => void
  className?: string
  children: ReactNode
}

export function DistralWindow({ title, zIndex, onClose, className, children }: DistralWindowProps) {
  return (
    <div className={cn(styles.window, className)} style={{ zIndex }} role="dialog" aria-label={title}>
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
