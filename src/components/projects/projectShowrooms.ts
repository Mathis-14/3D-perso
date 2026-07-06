// Showroom slugs and homepage section anchor IDs — pure data, no functions.

export const SHOWROOM_SLUGS = ['distral', 'p2', 'p3', 'p4', 'p5'] as const

export type ShowroomSlug = (typeof SHOWROOM_SLUGS)[number]

export const PROJECT_SECTION_IDS: Record<ShowroomSlug, string> = {
  distral: 'project-distral',
  p2: 'project-p2',
  p3: 'project-p3',
  p4: 'project-p4',
  p5: 'project-p5'
}

export function isShowroomSlug(slug: string): slug is ShowroomSlug {
  return (SHOWROOM_SLUGS as readonly string[]).includes(slug)
}

export function getProjectSectionId(slug: string): string | undefined {
  if (!isShowroomSlug(slug)) return undefined
  return PROJECT_SECTION_IDS[slug]
}
