'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import type { Project } from './projectsData'
import { isShowroomSlug } from './projectShowrooms'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/utils'
import styles from './ProjectCard.module.css'

interface ProjectCardProps {
  project: Project
  index: number
  isCenter?: boolean
}

export function ProjectCard({ project, index, isCenter = false }: ProjectCardProps) {
  const router = useRouter()
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLButtonElement>(null)
  const hasCover = Boolean(project.coverImage) || project.posterStyle === 'mantra'
  const posterStyle = project.posterStyle ?? (hasCover ? 'screenshot' : undefined)
  const isDistralPoster = posterStyle === 'distral'
  const isLogoPoster = posterStyle === 'logo'
  const isDualLogoPoster = posterStyle === 'dual-logo'
  const isCviPoster = posterStyle === 'cvi'
  const isMantraPoster = posterStyle === 'mantra'
  const isLightPoster = isLogoPoster || isDualLogoPoster || isMantraPoster
  const isScreenshotPoster =
    hasCover &&
    !isDistralPoster &&
    !isLogoPoster &&
    !isDualLogoPoster &&
    !isCviPoster &&
    !isMantraPoster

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
    if (isShowroomSlug(project.slug)) {
      window.dispatchEvent(
        new CustomEvent('hero:project-focus', { detail: { slug: project.slug } })
      )
      return
    }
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
        'group relative block w-full cursor-pointer text-left outline-none',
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
          'relative isolate h-full min-h-0 overflow-hidden pb-6 transition-shadow duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
          hasCover && styles.coverCard,
          isLogoPoster && styles.coverCardLight,
          isDualLogoPoster && styles.coverCardLightWarm,
          isMantraPoster && styles.coverCardLight,
          hasCover &&
            !isLightPoster &&
            'group-hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.35),0_8px_24px_-8px_rgba(250,80,15,0.15)]',
          hasCover &&
            !isLightPoster &&
            'group-focus-visible:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.35),0_8px_24px_-8px_rgba(250,80,15,0.15)]',
          isLightPoster &&
            'group-hover:shadow-[0_30px_60px_-15px_rgba(20,17,15,0.12),0_8px_24px_-8px_rgba(250,80,15,0.08)]',
          isLightPoster &&
            'group-focus-visible:shadow-[0_30px_60px_-15px_rgba(20,17,15,0.12),0_8px_24px_-8px_rgba(250,80,15,0.08)]',
          !hasCover &&
            'group-hover:shadow-[0_30px_60px_-15px_rgba(20,17,15,0.12),0_8px_24px_-8px_rgba(250,80,15,0.08)]',
          !hasCover &&
            'group-focus-visible:shadow-[0_30px_60px_-15px_rgba(20,17,15,0.12),0_8px_24px_-8px_rgba(250,80,15,0.08)]'
        )}
      >
        {hasCover && project.coverImage && isDistralPoster && (
          <div className={styles.coverPoster} aria-hidden>
            <span className={styles.coverSky} />
            <div className={styles.coverLogoZone}>
              <Image
                src={project.coverImage}
                alt=""
                width={2200}
                height={760}
                className={styles.coverLogoImage}
                priority={isCenter}
                sizes="(max-width: 768px) 320px, (max-width: 1024px) 260px, 300px"
              />
            </div>
            <span className={styles.coverStripes} />
            <span className={styles.coverTextScrim} />
          </div>
        )}

        {hasCover && project.coverImage && isLogoPoster && (
          <div className={styles.logoPoster} aria-hidden>
            <div className={styles.logoPosterZone}>
              <Image
                src={project.coverImage}
                alt=""
                width={540}
                height={160}
                className={styles.logoPosterImage}
                priority={isCenter}
                unoptimized
                sizes="(max-width: 768px) 320px, (max-width: 1024px) 260px, 300px"
              />
            </div>
          </div>
        )}

        {hasCover && project.coverImage && project.coverImageSecondary && isDualLogoPoster && (
          <div className={styles.dualLogoPoster} aria-hidden>
            <div className={styles.dualLogoZone}>
              <div className={styles.dualLogoRow}>
                <Image
                  src={project.coverImage}
                  alt=""
                  width={1024}
                  height={115}
                  className={styles.dualLogoMark}
                  priority={isCenter}
                  unoptimized
                  sizes="(max-width: 768px) 120px, 100px"
                />
                <span className={styles.dualLogoSeparator} aria-hidden>
                  ×
                </span>
                <Image
                  src={project.coverImageSecondary}
                  alt=""
                  width={308}
                  height={62}
                  className={styles.dualLogoMark}
                  priority={isCenter}
                  unoptimized
                  sizes="(max-width: 768px) 90px, 80px"
                />
              </div>
            </div>
          </div>
        )}

        {hasCover && project.coverImage && isCviPoster && (
          <div className={styles.cviPoster} aria-hidden>
            <span className={styles.cviPosterField} />
            <Image
              src={project.coverImage}
              alt=""
              fill
              className={styles.cviPosterImage}
              priority={isCenter}
              unoptimized
              sizes="(max-width: 768px) 320px, (max-width: 1024px) 260px, 300px"
            />
            <span className={styles.cviPosterScrim} />
          </div>
        )}

        {isMantraPoster && (
          <div className={styles.mantraWordmarkPoster} aria-hidden>
            <span className={styles.mantraWordmarkField} />
            <div className={styles.mantraWordmarkZone}>
              <span className={styles.mantraWordmark}>
                mantra<span className={styles.mantraWordmarkDot}>.</span>
              </span>
            </div>
          </div>
        )}

        {hasCover && project.coverImage && isScreenshotPoster && (
          <div className={styles.screenshotPoster} aria-hidden>
            <Image
              src={project.coverImage}
              alt=""
              fill
              className={styles.screenshotImage}
              priority={isCenter}
              sizes="(max-width: 768px) 320px, (max-width: 1024px) 260px, 300px"
            />
            <span className={styles.screenshotScrim} />
          </div>
        )}

        {!reduced && (
          <span
            aria-hidden
            className={cn(
              'pointer-events-none absolute inset-0 transition-opacity duration-300',
              hasCover ? styles.coverGlare : 'z-[1]',
              hasCover
                ? cn(
                    isCenter ? 'opacity-[0.08]' : 'opacity-0',
                    'group-hover:opacity-[0.14] group-focus-visible:opacity-[0.14]'
                  )
                : cn(
                    isCenter ? 'opacity-[0.2]' : 'opacity-0',
                    'group-hover:opacity-100 group-focus-visible:opacity-100'
                  )
            )}
            style={{
              background: hasCover
                ? 'radial-gradient(320px circle at calc(var(--mx) * 100%) calc(var(--my) * 100%), rgba(250,80,15,0.12), transparent 55%)'
                : 'radial-gradient(320px circle at calc(var(--mx) * 100%) calc(var(--my) * 100%), rgba(250,80,15,0.12), transparent 55%)'
            }}
          />
        )}

        <div
          className={cn(
            'relative flex min-h-0 flex-1 flex-col',
            hasCover ? styles.coverContent : 'z-10'
          )}
        >
          {hasCover ? (
            <>
              <CardHeader className="px-5 pt-6 pb-0 text-center">
                <span
                  className={cn(
                    'block font-mono text-[0.65rem] leading-snug tracking-[0.18em] uppercase',
                    isLightPoster ? styles.coverEyebrowLight : styles.coverEyebrow
                  )}
                >
                  {project.eyebrow}
                </span>
              </CardHeader>

              <CardContent className="flex min-h-0 flex-1 flex-col px-5 py-0">
                <ul
                  className={cn(
                    'mt-auto flex flex-col gap-2 text-center font-mono text-[0.62rem] tracking-[0.1em] uppercase',
                    isMantraPoster ? 'pb-3' : 'pb-1',
                    isLightPoster ? styles.coverMetaLight : styles.coverMeta
                  )}
                >
                  {project.meta.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </CardContent>
            </>
          ) : (
            <>
              <CardHeader className="px-5 pt-6 pb-0">
                <span className="block font-mono text-[0.65rem] leading-snug tracking-[0.18em] uppercase text-muted-foreground">
                  {project.eyebrow}
                </span>
              </CardHeader>

              <CardContent className="flex min-h-0 flex-1 flex-col gap-0 px-5 py-0">
                <h3
                  className={cn(
                    'min-w-0 font-display text-[1.35rem] leading-[1.12] font-medium tracking-[-0.035em] break-words text-foreground',
                    !isCenter && 'line-clamp-5',
                    isCenter && 'line-clamp-6'
                  )}
                >
                  {project.title}
                </h3>
                <p
                  className={cn(
                    'mt-3.5 text-[0.9375rem] leading-[1.6] text-muted-foreground',
                    isCenter ? 'line-clamp-6' : 'line-clamp-5'
                  )}
                >
                  {project.summary}
                </p>
                <ul className="mt-auto flex flex-col gap-2 border-t border-border/60 pt-5 font-mono text-[0.62rem] tracking-[0.1em] uppercase text-muted-foreground">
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
            </>
          )}
        </div>

        {!hasCover && (
          <span
            aria-hidden
            className="absolute inset-x-0 bottom-0 z-10 h-px"
            style={{
              background: `linear-gradient(90deg, transparent, ${project.accent}55, transparent)`
            }}
          />
        )}
        {!hasCover && (
          <span
            aria-hidden
            className="pointer-events-none absolute right-5 top-5 z-10 font-mono text-[2.75rem] leading-none font-medium tracking-[-0.04em] text-foreground/[0.06] select-none"
          >
            {String(index + 1).padStart(2, '0')}
          </span>
        )}
      </Card>
    </button>
  )
}
