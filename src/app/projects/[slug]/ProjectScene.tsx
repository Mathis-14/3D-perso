'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import type { Project } from '@/components/projects/projectsData'
import { AnthropicVoodooCaseStudy } from '@/components/projects/anthropic-voodoo/AnthropicVoodooCaseStudy'
import { CviCaseStudy } from '@/components/projects/cvi/CviCaseStudy'
import { DistralCaseStudy } from '@/components/projects/distral/DistralCaseStudy'
import { MantraCaseStudy } from '@/components/projects/mantra/MantraCaseStudy'
import { OpenAlphaCaseStudy } from '@/components/projects/openalpha/OpenAlphaCaseStudy'
import { Button } from '@/components/ui/Button'
import styles from './ProjectScene.module.css'
import { ProjectSceneVoid } from './ProjectSceneVoid'

interface ProjectSceneProps {
  project: Project
}

function ShowroomFullscreen({
  project,
  children
}: {
  project: Project
  children: ReactNode
}) {
  return (
    <div className={styles.distralRoot}>
      <header className={styles.distralTopBar}>
        <Button asChild variant="outline" size="sm" className={styles.backButton}>
          <Link href="/">
            <ArrowLeft className="size-3.5" />
            Back to portfolio
          </Link>
        </Button>
        <span className={styles.crumb}>{project.eyebrow}</span>
      </header>
      {children}
    </div>
  )
}

export function ProjectScene({ project }: ProjectSceneProps) {
  switch (project.slug) {
    case 'distral':
      return (
        <ShowroomFullscreen project={project}>
          <DistralCaseStudy variant="fullscreen" />
        </ShowroomFullscreen>
      )
    case 'p2':
      return (
        <ShowroomFullscreen project={project}>
          <AnthropicVoodooCaseStudy variant="fullscreen" />
        </ShowroomFullscreen>
      )
    case 'p3':
      return (
        <ShowroomFullscreen project={project}>
          <MantraCaseStudy variant="fullscreen" />
        </ShowroomFullscreen>
      )
    case 'p4':
      return (
        <ShowroomFullscreen project={project}>
          <OpenAlphaCaseStudy variant="fullscreen" />
        </ShowroomFullscreen>
      )
    case 'p5':
      return (
        <ShowroomFullscreen project={project}>
          <CviCaseStudy variant="fullscreen" />
        </ShowroomFullscreen>
      )
    default:
      return <ProjectSceneVoid project={project} />
  }
}
