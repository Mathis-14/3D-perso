'use client'

import { memo, useEffect } from 'react'
import { ProjectShowcase } from './projects/ProjectShowcase'
import {
  AnthropicVoodooCaseStudy,
  CviCaseStudy,
  DistralCaseStudy,
  MantraCaseStudy,
  OpenAlphaCaseStudy,
} from './projects/lazyCaseStudies'
import { warmShowrooms } from './showroomPrefetch'

type LandingShowroomsProps = {
  /** Mount hidden in brightStage during detonation so handoff reveals warm UI. */
  mountActive: boolean
}

/** Showroom fan + case studies — mount on detonation, visible when brightStage fades in. */
export const LandingShowrooms = memo(function LandingShowrooms({ mountActive }: LandingShowroomsProps) {
  useEffect(() => {
    if (mountActive) warmShowrooms()
  }, [mountActive])

  if (!mountActive) {
    return null
  }

  return (
    <>
      <ProjectShowcase />
      <DistralCaseStudy id="project-distral" />
      <AnthropicVoodooCaseStudy id="project-p2" />
      <MantraCaseStudy id="project-p3" />
      <OpenAlphaCaseStudy id="project-p4" />
      <CviCaseStudy id="project-p5" />
    </>
  )
})
