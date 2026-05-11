'use client'

import { projects } from './projectsData'
import { ProjectCard } from './ProjectCard'

export function ProjectShowcase() {
  return (
    <section
      aria-label="Selected projects"
      className="relative z-[3] mx-auto w-full max-w-[1100px] px-6 py-24 sm:px-8 sm:py-28"
    >
      <header className="mb-12 sm:mb-16">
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

      <ul className="flex flex-col gap-6 sm:gap-7">
        {projects.map((project, i) => (
          <li key={project.slug}>
            <ProjectCard project={project} index={i} />
          </li>
        ))}
      </ul>

      <footer className="mt-24 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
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
