'use client'

import dynamic from 'next/dynamic'

export const DistralCaseStudy = dynamic(
  () => import('./distral/DistralCaseStudy').then((mod) => mod.DistralCaseStudy),
  { ssr: false },
)

export const AnthropicVoodooCaseStudy = dynamic(
  () =>
    import('./anthropic-voodoo/AnthropicVoodooCaseStudy').then(
      (mod) => mod.AnthropicVoodooCaseStudy,
    ),
  { ssr: false },
)

export const MantraCaseStudy = dynamic(
  () => import('./mantra/MantraCaseStudy').then((mod) => mod.MantraCaseStudy),
  { ssr: false },
)

export const OpenAlphaCaseStudy = dynamic(
  () => import('./openalpha/OpenAlphaCaseStudy').then((mod) => mod.OpenAlphaCaseStudy),
  { ssr: false },
)

export const CviCaseStudy = dynamic(
  () => import('./cvi/CviCaseStudy').then((mod) => mod.CviCaseStudy),
  { ssr: false },
)

/** Void-import all case-study chunks for prefetch during charge/detonation warm. */
export function prefetchCaseStudyChunks() {
  void import('./distral/DistralCaseStudy')
  void import('./anthropic-voodoo/AnthropicVoodooCaseStudy')
  void import('./mantra/MantraCaseStudy')
  void import('./openalpha/OpenAlphaCaseStudy')
  void import('./cvi/CviCaseStudy')
}
