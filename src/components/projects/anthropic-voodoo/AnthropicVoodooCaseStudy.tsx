'use client'

import { useCallback, useEffect, useRef } from 'react'
import { ExternalLink } from 'lucide-react'
import { projects } from '@/components/projects/projectsData'
import { Button } from '@/components/ui/Button'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { AnthropicVoodooSlideDeck } from './AnthropicVoodooSlideDeck'
import { AnthropicVoodooAccentCanvas } from './AnthropicVoodooAccentCanvas'
import { ProjectTeamCredit } from '@/components/projects/ProjectTeamCredit'
import {
  ANTHROPIC_VOODOO_LIVE,
  ANTHROPIC_VOODOO_SOURCE,
  anthropicVoodooTeam
} from './anthropicVoodooContent'
import styles from './AnthropicVoodooCaseStudy.module.css'

export type AnthropicVoodooCaseStudyVariant = 'embedded' | 'fullscreen'

interface AnthropicVoodooCaseStudyProps {
  id?: string
  variant?: AnthropicVoodooCaseStudyVariant
}

export function AnthropicVoodooCaseStudy({
  id = 'project-p2',
  variant = 'embedded'
}: AnthropicVoodooCaseStudyProps) {
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLElement>(null)
  const project = projects.find((p) => p.slug === 'p2')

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
      data-showroom-theme="p2"
      aria-label="Anthropic x Voodoo case study"
    >
      <AnthropicVoodooAccentCanvas rootRef={rootRef} />

      <div className={styles.sectionInner}>
        <header className={styles.header}>
          <div className={styles.headerCopy}>
            <span className={styles.eyebrow}>{project?.eyebrow ?? 'Project n°02'}</span>
            <h2 className={styles.title}>
              {project?.title ?? 'Anthropic x Voodoo Hackathon 🏆 Winner of Track 2'}
            </h2>
            <p className={styles.summary}>
              {project?.summary ?? 'Automate playable ads from video gameplay.'}
            </p>
            <ProjectTeamCredit
              team={anthropicVoodooTeam}
              className={styles.teamCredit}
              labelClassName={styles.teamLabel}
            />
          </div>
          <div className={styles.headerActions}>
            <Button asChild variant="default" size="sm">
              <a href={ANTHROPIC_VOODOO_LIVE} target="_blank" rel="noreferrer">
                View live
                <ExternalLink className="size-3.5" />
              </a>
            </Button>
            <Button asChild variant="outline" size="sm">
              <a href={ANTHROPIC_VOODOO_SOURCE} target="_blank" rel="noreferrer">
                Source
              </a>
            </Button>
          </div>
        </header>

        <AnthropicVoodooSlideDeck />
      </div>
    </section>
  )
}
