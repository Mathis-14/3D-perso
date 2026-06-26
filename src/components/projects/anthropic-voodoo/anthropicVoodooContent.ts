// Playable ads for the Anthropic × Voodoo single showcase slide.

export const ANTHROPIC_VOODOO_LIVE = 'https://anthropic-voodoo-hackathon.vercel.app/'
export const ANTHROPIC_VOODOO_SOURCE = 'https://github.com/eliottvalette/Anthropic-Voodoo-Hackathon'

const PLAYABLE_BASE = '/projects/anthropic-voodoo/playables'

export interface AnthropicPlayable {
  id: string
  title: string
  src: string
  badge?: string
}

/** Featured on the single portfolio slide */
export const anthropicFeaturedPlayables: AnthropicPlayable[] = [
  {
    id: 'castle',
    title: 'Castle Clashers',
    src: `${PLAYABLE_BASE}/castle_clashers.html`,
    badge: 'Imposed demo'
  },
  {
    id: 'plane',
    title: 'Epic Plane Evolution',
    src: `${PLAYABLE_BASE}/airplane-evolution.html`
  }
]
