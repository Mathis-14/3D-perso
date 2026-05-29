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
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/Card'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/utils'

const ICONS: Record<ProjectIcon, LucideIcon> = {
  bot: Bot,
  'line-chart': LineChart,
  lightbulb: Lightbulb,
  telescope: Telescope
}

interface ProjectCardProps {
  project: Project
  index: number
  isCenter?: boolean
}

export function ProjectCard({ project, index, isCenter = false }: ProjectCardProps) {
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
        'group relative block w-full text-left outline-none',
        'aspect-[9/14] md:aspect-[9/14] md:h-auto',
        'transition-transform duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
        'focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        !reduced && 'max-md:hover:-translate-y-0.5'
      )}
      style={{ ['--mx' as string]: '0.5', ['--my' as string]: '0.5' }}
    >
      <Card
        variant="portrait"
        className={cn(
          'relative isolate h-full min-h-0 overflow-hidden transition-shadow duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
          'group-hover:shadow-[0_30px_60px_-15px_rgba(20,17,15,0.12),0_8px_24px_-8px_rgba(250,80,15,0.08)]',
          'group-focus-visible:shadow-[0_30px_60px_-15px_rgba(20,17,15,0.12),0_8px_24px_-8px_rgba(250,80,15,0.08)]'
        )}
      >
        {!reduced && (
          <span
            aria-hidden
            className={cn(
              'pointer-events-none absolute inset-0 transition-opacity duration-300',
              isCenter ? 'opacity-[0.2]' : 'opacity-0',
              'group-hover:opacity-100 group-focus-visible:opacity-100'
            )}
            style={{
              background:
                'radial-gradient(320px circle at calc(var(--mx) * 100%) calc(var(--my) * 100%), rgba(250,80,15,0.12), transparent 55%)'
            }}
          />
        )}

        <CardHeader className="px-5 pt-5">
          <div className="flex items-start justify-between gap-2">
            <span className="text-muted-foreground font-mono text-[0.65rem] leading-snug tracking-[0.16em] uppercase">
              {project.eyebrow}
            </span>
            <span
              className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-border"
              style={{ color: project.accent, backgroundColor: `${project.accent}14` }}
            >
              <Icon className="size-4" />
            </span>
          </div>
        </CardHeader>

        <CardContent className="flex min-h-0 flex-1 flex-col px-5 py-0">
          <h3
            className={cn(
              'font-display text-[clamp(1.2rem,2.2vw,1.45rem)] leading-[1.08] font-medium tracking-[-0.03em] text-foreground text-balance',
              !isCenter && 'line-clamp-4',
              isCenter && 'line-clamp-5'
            )}
          >
            {project.title}
          </h3>
          <p
            className={cn(
              'text-muted-foreground mt-2.5 text-sm leading-[1.55]',
              isCenter ? 'line-clamp-5' : 'line-clamp-4'
            )}
          >
            {project.summary}
          </p>
          <ul className="mt-auto flex flex-col gap-1.5 pt-4 text-muted-foreground font-mono text-[0.62rem] tracking-[0.08em] uppercase">
            {project.meta.map((m) => (
              <li key={m} className="inline-flex items-center gap-2">
                <span
                  aria-hidden
                  className="size-1 shrink-0 rounded-full"
                  style={{ backgroundColor: project.accent }}
                />
                <span className={cn(!isCenter && 'line-clamp-1')}>{m}</span>
              </li>
            ))}
          </ul>
        </CardContent>

        <CardFooter className="mt-auto gap-2 px-5 pb-5 pt-2">
          <div className="flex min-w-0 flex-col gap-1">
            {project.live && (
              <span className="text-muted-foreground inline-flex items-center gap-1 font-mono text-[0.62rem] tracking-[0.12em] uppercase">
                <ExternalLink className="size-3 shrink-0" /> Live
              </span>
            )}
            {project.source && (
              <span className="text-muted-foreground inline-flex items-center gap-1 font-mono text-[0.62rem] tracking-[0.12em] uppercase">
                <GitBranch className="size-3 shrink-0" /> Source
              </span>
            )}
          </div>
          <span
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium transition-transform duration-300 group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5"
            style={{ color: project.accent }}
          >
            Open
            <ArrowRight className="size-3.5" />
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
          className="pointer-events-none absolute right-4 top-4 font-mono text-[2.5rem] leading-none font-medium tracking-[-0.04em] text-foreground/[0.07] select-none"
        >
          {String(index + 1).padStart(2, '0')}
        </span>
      </Card>
    </button>
  )
}
