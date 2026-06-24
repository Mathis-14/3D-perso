'use client'

import { useCallback, useEffect, useRef } from 'react'
import { ExternalLink } from 'lucide-react'
import { projects } from '@/components/projects/projectsData'
import { Button } from '@/components/ui/Button'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { OpenAlphaAccentCanvas } from './OpenAlphaAccentCanvas'
import { OpenAlphaDesktop } from './OpenAlphaDesktop'
import { OPENALPHA_SOURCE } from './openalphaContent'
import styles from './OpenAlphaCaseStudy.module.css'

export type OpenAlphaCaseStudyVariant = 'embedded' | 'fullscreen'

interface OpenAlphaCaseStudyProps {
  id?: string
  variant?: OpenAlphaCaseStudyVariant
}

export function OpenAlphaCaseStudy({ id = 'project-p3', variant = 'embedded' }: OpenAlphaCaseStudyProps) {
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLElement>(null)
  const project = projects.find((p) => p.slug === 'p3')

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
      aria-label="OpenAlpha case study"
    >
      <OpenAlphaAccentCanvas rootRef={rootRef} />

      <div className={styles.sectionInner}>
        <header className={styles.header}>
          <div className={styles.headerCopy}>
            <span className={styles.eyebrow}>{project?.eyebrow ?? 'Project n°03'}</span>
            <h2 className={styles.title}>{project?.title ?? 'OpenAlpha'}</h2>
            <p className={styles.summary}>
              {project?.summary ??
                'Aggregator of financial data with a built-in AI agent and quant interface for volatility surface calibration and option analysis.'}
            </p>
          </div>
          <div className={styles.headerActions}>
            <Button asChild variant="default" size="sm">
              <a href={project?.source ?? OPENALPHA_SOURCE} target="_blank" rel="noreferrer">
                View source
                <ExternalLink className="size-3.5" />
              </a>
            </Button>
          </div>
        </header>

        <OpenAlphaDesktop />
      </div>
    </section>
  )
}
