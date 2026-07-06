'use client'

import { useCallback, useEffect, useRef } from 'react'
import { ExternalLink, Play } from 'lucide-react'
import { projects } from '@/components/projects/projectsData'
import { Button } from '@/components/ui/Button'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { MantraShowcase } from './MantraShowcase'
import { MANTRA_LIVE, MANTRA_SOURCE } from './mantraContent'
import styles from './MantraCaseStudy.module.css'

export type MantraCaseStudyVariant = 'embedded' | 'fullscreen'

interface MantraCaseStudyProps {
  id?: string
  variant?: MantraCaseStudyVariant
}

export function MantraCaseStudy({ id = 'project-p3', variant = 'embedded' }: MantraCaseStudyProps) {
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
      data-showroom-theme="p3"
      aria-label="Mantra case study"
    >
      <div className={styles.sectionWash} aria-hidden />

      <div className={styles.sectionInner}>
        <header className={styles.header}>
          <div className={styles.headerCopy}>
            <span className={styles.eyebrow}>{project?.eyebrow ?? 'Project n°03'}</span>
            <h2 className={styles.title}>{project?.title ?? 'Mantra'}</h2>
            <p className={styles.summary}>
              {project?.summary ??
                'Gemini Computer Use playtests HTML prototypes, then variants, ad creatives, and keep/kill decisions.'}
            </p>
          </div>
          <div className={styles.headerActions}>
            <Button asChild variant="default" size="sm" className={styles.primaryCta}>
              <a href={project?.live ?? MANTRA_LIVE} target="_blank" rel="noreferrer">
                Watch demo
                <Play className="size-3.5" />
              </a>
            </Button>
            <Button asChild variant="outline" size="sm" className={styles.outlineCta}>
              <a href={project?.source ?? MANTRA_SOURCE} target="_blank" rel="noreferrer">
                Source
                <ExternalLink className="size-3.5" />
              </a>
            </Button>
          </div>
        </header>

        <MantraShowcase />
      </div>
    </section>
  )
}
