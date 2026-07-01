'use client'

import { useCallback, useEffect, useRef } from 'react'
import { ExternalLink } from 'lucide-react'
import { projects } from '@/components/projects/projectsData'
import { Button } from '@/components/ui/Button'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { CviAccentCanvas } from './CviAccentCanvas'
import { CviDesktop } from './CviDesktop'
import { CVI_SOURCE } from './cviContent'
import styles from './CviCaseStudy.module.css'

export type CviCaseStudyVariant = 'embedded' | 'fullscreen'

interface CviCaseStudyProps {
  id?: string
  variant?: CviCaseStudyVariant
}

export function CviCaseStudy({ id = 'project-p4', variant = 'embedded' }: CviCaseStudyProps) {
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLElement>(null)
  const project = projects.find((p) => p.slug === 'p4')

  const scrollToProjects = useCallback(() => {
    const showcase = document.querySelector('[aria-label="Selected projects"]')
    showcase?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
    window.dispatchEvent(new CustomEvent('hero:project-blur'))
  }, [reduced])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || variant === 'fullscreen') return
      const root = rootRef.current
      if (!root) return
      const rect = root.getBoundingClientRect()
      const inView = rect.top < window.innerHeight && rect.bottom > 0
      if (inView) scrollToProjects()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [scrollToProjects, variant])

  return (
    <section
      ref={rootRef}
      id={id}
      className={styles.section}
      data-variant={variant}
      data-showroom-theme="p4"
      aria-label="CVI volatility surface case study"
    >
      <CviAccentCanvas rootRef={rootRef} />

      <div className={styles.sectionInner}>
        <header className={styles.header}>
          <div className={styles.headerCopy}>
            <span className={styles.eyebrow}>{project?.eyebrow ?? 'Project n°04'}</span>
            <h2 className={styles.title}>{project?.title ?? 'CVI Volatility surface calibration'}</h2>
            <p className={styles.summary}>
              {project?.summary ??
                'Build an implementation of a non-parametric model used to fit volatility surfaces.'}
            </p>
          </div>
          <div className={styles.headerActions}>
            <Button asChild variant="default" size="sm">
              <a href={project?.source ?? CVI_SOURCE} target="_blank" rel="noreferrer">
                View source
                <ExternalLink className="size-3.5" />
              </a>
            </Button>
          </div>
        </header>

        <CviDesktop />
      </div>
    </section>
  )
}
