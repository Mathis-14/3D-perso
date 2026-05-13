'use client'

import { useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowRight,
  Bot,
  ExternalLink,
  GitBranch,
  Lightbulb,
  LineChart,
  Telescope,
  type LucideIcon
} from 'lucide-react'
import type { Project, ProjectIcon } from './projectsData'

const ICONS: Record<ProjectIcon, LucideIcon> = {
  bot: Bot,
  'line-chart': LineChart,
  lightbulb: Lightbulb,
  telescope: Telescope
}
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/utils'

interface ProjectCardProps {
  project: Project
  index: number
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  const router = useRouter()
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLButtonElement>(null)
  const Icon = ICONS[project.icon]

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reduced) return
    const el = rootRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const mx = (e.clientX - rect.left) / rect.width
    const my = (e.clientY - rect.top) / rect.height
    el.style.setProperty('--mx', mx.toFixed(3))
    el.style.setProperty('--my', my.toFixed(3))
  }

  const handleLeave = () => {
    const el = rootRef.current
    if (!el) return
    el.style.setProperty('--mx', '0.5')
    el.style.setProperty('--my', '0.5')
  }

  const handleClick = () => {
    router.push(`/projects/${project.slug}`)
  }

  return (
    <button
      ref={rootRef}
      type="button"
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={handleClick}
      aria-label={`Open ${project.title}`}
      className={cn(
        'group relative block w-full text-left transition-transform duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
        !reduced && 'hover:-translate-y-0.5'
      )}
      style={{ ['--mx' as string]: '0.5', ['--my' as string]: '0.5' }}
    >
      <Card
        className={cn(
          'relative isolate overflow-hidden transition-shadow duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
          'group-hover:shadow-[0_30px_60px_-15px_rgba(20,17,15,0.10),0_8px_20px_-8px_rgba(20,17,15,0.06)]'
        )}
      >
        {/* glare layer — follows cursor via --mx / --my custom props */}
        {!reduced && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background:
                'radial-gradient(420px circle at calc(var(--mx) * 100%) calc(var(--my) * 100%), rgba(250,80,15,0.10), transparent 55%)'
            }}
          />
        )}

        <CardHeader>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground font-mono text-[0.72rem] tracking-[0.18em] uppercase">
              {project.eyebrow}
            </span>
            <span
              className="flex size-10 items-center justify-center rounded-lg border border-border"
              style={{ color: project.accent, backgroundColor: `${project.accent}14` }}
            >
              <Icon className="size-5" />
            </span>
          </div>
        </CardHeader>

        <CardContent className="pt-2">
          <h3 className="font-display text-[clamp(1.6rem,3vw,2.4rem)] leading-[1.04] font-medium tracking-[-0.035em] text-foreground text-balance">
            {project.title}
          </h3>
          <p className="text-muted-foreground mt-4 max-w-[58ch] text-base leading-[1.6]">
            {project.summary}
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-muted-foreground font-mono text-[0.7rem] tracking-[0.1em] uppercase">
            {project.meta.map((m) => (
              <li key={m} className="inline-flex items-center gap-2">
                <span
                  aria-hidden
                  className="size-1 rounded-full"
                  style={{ backgroundColor: project.accent }}
                />
                {m}
              </li>
            ))}
          </ul>
        </CardContent>

        <CardFooter className="pt-4">
          <div className="flex items-center gap-4">
            {project.live && (
              <span className="text-muted-foreground inline-flex items-center gap-1.5 font-mono text-[0.7rem] tracking-[0.14em] uppercase">
                <ExternalLink className="size-3" /> Live
              </span>
            )}
            {project.source && (
              <span className="text-muted-foreground inline-flex items-center gap-1.5 font-mono text-[0.7rem] tracking-[0.14em] uppercase">
                <GitBranch className="size-3" /> Source
              </span>
            )}
          </div>
          <span
            className="inline-flex items-center gap-2 font-medium transition-transform duration-300 group-hover:translate-x-1"
            style={{ color: project.accent }}
          >
            Open
            <ArrowRight className="size-4" />
          </span>
        </CardFooter>
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-px"
          style={{
            background: `linear-gradient(90deg, transparent, ${project.accent}55, transparent)`
          }}
        />
        <span
          aria-hidden
          className="text-muted-foreground/30 absolute right-6 top-6 font-mono text-[0.65rem] tracking-[0.18em]"
        >
          {String(index + 1).padStart(2, '0')}
        </span>
      </Card>
    </button>
  )
}
