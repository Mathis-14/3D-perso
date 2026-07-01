'use client'

import { useCallback, useEffect, useRef } from 'react'
import { ExternalLink } from 'lucide-react'
import { projects } from '@/components/projects/projectsData'
import { Button } from '@/components/ui/Button'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { DistralAccentCanvas } from './DistralAccentCanvas'
import { DistralDesktop } from './DistralDesktop'
import { ProjectTeamCredit } from '@/components/projects/ProjectTeamCredit'
import { DISTRAL_LIVE, DISTRAL_SOURCE, distralTeam } from './distralContent'
import styles from './DistralCaseStudy.module.css'

export type DistralCaseStudyVariant = 'embedded' | 'fullscreen'

interface DistralCaseStudyProps {
  id?: string
  variant?: DistralCaseStudyVariant
}

export function DistralCaseStudy({ id = 'project-distral', variant = 'embedded' }: DistralCaseStudyProps) {
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLElement>(null)
  const project = projects.find((p) => p.slug === 'distral')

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
      data-showroom-theme="distral"
      aria-label="Distral AI case study"
    >
      <DistralAccentCanvas rootRef={rootRef} />

      <div className={styles.sectionInner}>
        <header className={styles.header}>
          <div className={styles.headerCopy}>
            <span className={styles.eyebrow}>{project?.eyebrow ?? 'Project n°01'}</span>
            <h2 className={styles.title}>{project?.title ?? 'Distral AI'}</h2>
            <p className={styles.summary}>
              {project?.summary ??
                'You play the assistant. Each NPC is a Mistral agent with goals and fears.'}
            </p>
            <ProjectTeamCredit
              team={distralTeam}
              className={styles.teamCredit}
              labelClassName={styles.teamLabel}
            />
          </div>
          <div className={styles.headerActions}>
            <Button asChild variant="default" size="sm">
              <a href={project?.live ?? DISTRAL_LIVE} target="_blank" rel="noreferrer">
                Play live
                <ExternalLink className="size-3.5" />
              </a>
            </Button>
            <Button asChild variant="outline" size="sm">
              <a href={project?.source ?? DISTRAL_SOURCE} target="_blank" rel="noreferrer">
                Source
              </a>
            </Button>
          </div>
        </header>

        <DistralDesktop />
      </div>
    </section>
  )
}
