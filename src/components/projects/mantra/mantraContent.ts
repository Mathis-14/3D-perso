// Mantra pipeline surfaces — synced README screenshots.

export const MANTRA_LIVE = 'https://www.youtube.com/watch?v=0yRIkQtd0lo'
export const MANTRA_SOURCE = 'https://github.com/Mathis-14/mantra-raise-hackathon'

const ASSET = '/projects/mantra/screens'

export interface MantraSurface {
  id: string
  label: string
  step: string
  image: string
  imageWidth: number
  imageHeight: number
  /** CSS aspect-ratio for the screenshot stage (e.g. "21/9"). */
  aspect: string
  /** CSS object-position for the screenshot image. */
  objectPosition: string
  /** Optional CSS max-height override for the screenshot stage. */
  stageMaxHeight?: string
}

/** Dimensions match synced README PNGs (2880×1800, full pipeline UI). */
export const mantraSurfaces: MantraSurface[] = [
  {
    id: 'landing',
    label: 'Upload',
    step: '1 · Prototype',
    image: `${ASSET}/landing.png`,
    imageWidth: 2880,
    imageHeight: 1800,
    aspect: '16/10',
    objectPosition: 'center top'
  },
  {
    id: 'playtest',
    label: 'Playtest',
    step: '2 · Computer Use',
    image: `${ASSET}/playtest-carousel.png`,
    imageWidth: 2880,
    imageHeight: 1800,
    aspect: '16/10',
    objectPosition: 'center top'
  },
  {
    id: 'variants',
    label: 'Variants',
    step: '3 · Hypotheses',
    image: `${ASSET}/variants.png`,
    imageWidth: 2880,
    imageHeight: 1800,
    aspect: '16/10',
    objectPosition: 'center top'
  },
  {
    id: 'creatives',
    label: 'Creatives',
    step: '4 · Veo ads',
    image: `${ASSET}/ad-creatives.png`,
    imageWidth: 2880,
    imageHeight: 1800,
    aspect: '16/10',
    objectPosition: 'center top'
  },
  {
    id: 'dashboard',
    label: 'Decide',
    step: '5 · Keep / kill',
    image: `${ASSET}/dashboard.png`,
    imageWidth: 2880,
    imageHeight: 1800,
    aspect: '16/10',
    objectPosition: 'center top'
  }
]
