// OpenAlpha product surfaces — synced README screenshots.

export const OPENALPHA_LIVE = 'https://open-alpha-finance.vercel.app/'
export const OPENALPHA_SOURCE = 'https://github.com/Mathis-14/openalpha'

const ASSET = '/projects/openalpha/screens'

export type OpenAlphaSurfaceAccent = 'alpha' | 'quant'

export interface OpenAlphaSurface {
  id: string
  label: string
  route: string
  accent: OpenAlphaSurfaceAccent
  image: string
  imageWidth: number
  imageHeight: number
  altImage?: string
  altImageWidth?: number
  altImageHeight?: number
  altLabel?: string
}

export const openalphaSurfaces: OpenAlphaSurface[] = [
  {
    id: 'landing',
    label: 'Landing',
    route: '/',
    accent: 'alpha',
    image: `${ASSET}/landing.png`,
    imageWidth: 3008,
    imageHeight: 1718
  },
  {
    id: 'dashboards',
    label: 'Dashboards',
    route: '/dashboard',
    accent: 'alpha',
    image: `${ASSET}/stock-dashboard.png`,
    imageWidth: 3008,
    imageHeight: 1718,
    altImage: `${ASSET}/macro-dashboard.png`,
    altImageWidth: 3008,
    altImageHeight: 1718,
    altLabel: 'Macro'
  },
  {
    id: 'quant',
    label: 'Quant Alpha',
    route: '/quant',
    accent: 'quant',
    image: `${ASSET}/quant-alpha-showcase.png`,
    imageWidth: 3008,
    imageHeight: 1718
  },
  {
    id: 'data',
    label: 'Get the data',
    route: '/data',
    accent: 'alpha',
    image: `${ASSET}/get-the-data.png`,
    imageWidth: 3008,
    imageHeight: 1718
  }
]

export function getOpenAlphaSurface(id: string): OpenAlphaSurface | undefined {
  return openalphaSurfaces.find((s) => s.id === id)
}
