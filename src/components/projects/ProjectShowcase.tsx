'use client'

import type { CSSProperties } from 'react'
import { projects } from './projectsData'
import { ProjectCard } from './ProjectCard'
import { FAN_DESKTOP, FAN_TABLET, fanVars } from './fanLayout'
import fanStyles from './ProjectFan.module.css'
import { cn } from '@/lib/utils'

export function ProjectShowcase() {
  return (
    <section
      aria-label="Selected projects"
      className="relative z-[3] mx-auto w-full max-w-[1100px] px-6 py-24 sm:px-8 sm:py-28"
    >
      <header className="mb-12 sm:mb-16 md:mb-20">
        <span className="text-muted-foreground inline-flex items-center gap-3 font-mono text-[0.72rem] tracking-[0.2em] uppercase">
          <span className="block h-px w-8 bg-foreground/30" />
          Selected work
        </span>
        <h2 className="font-display mt-6 max-w-[18ch] text-[clamp(2.4rem,5vw,4rem)] leading-[1.02] font-medium tracking-[-0.04em] text-foreground text-balance">
          Things I have shipped, and things in flight.
        </h2>
        <p className="text-muted-foreground mt-5 max-w-[56ch] text-base leading-[1.6]">
          Each card opens a small interactive scene. The first one is real, the
          rest are placeholders for projects I am building this year.
        </p>
      </header>

      <div className={fanStyles.fanStage}>
        <ul
          className={fanStyles.fanList}
          aria-label="Project cards"
        >
          {projects.map((project, i) => {
            const isCenter = i === 0
            const desktop = FAN_DESKTOP[i]!
            const tablet = FAN_TABLET[i]!

            return (
              <li
                key={project.slug}
                className={cn(
                  fanStyles.fanItem,
                  isCenter && fanStyles.fanItemCenter
                )}
                style={{
                  ...fanVars(tablet),
                  ['--fan-rotate-lg' as string]: `${desktop.rotate}deg`,
                  ['--fan-tx-lg' as string]: `${desktop.translateX}px`,
                  ['--fan-ty-lg' as string]: `${desktop.translateY}px`,
                  ['--fan-scale-lg' as string]: String(desktop.scale),
                  ['--fan-z-lg' as string]: String(desktop.zIndex)
                } satisfies CSSProperties}
              >
                <ProjectCard
                  project={project}
                  index={i}
                  isCenter={isCenter}
                />
              </li>
            )
          })}
        </ul>
      </div>

      <footer className="mt-16 flex flex-col gap-2 sm:mt-24 sm:flex-row sm:items-center sm:justify-between md:mt-20">
        <span className="text-muted-foreground font-mono text-[0.7rem] tracking-[0.18em] uppercase">
          Mathis Villaret — HEC × ENSAE
        </span>
        <span className="text-muted-foreground/70 font-mono text-[0.7rem] tracking-[0.18em] uppercase">
          More soon
        </span>
      </footer>
    </section>
  )
}
