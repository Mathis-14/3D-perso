// Playable ads for the Anthropic × Voodoo single showcase slide.

import type { ProjectTeam } from '../projectTeam'

export const ANTHROPIC_VOODOO_LIVE = 'https://anthropic-voodoo-hackathon.vercel.app/'
export const ANTHROPIC_VOODOO_SOURCE = 'https://github.com/eliottvalette/Anthropic-Voodoo-Hackathon'

export const anthropicVoodooTeam: ProjectTeam = {
  label: 'Team E220',
  members: [
    { name: 'Nicolas Grimaldi', github: 'https://github.com/NgrimaldiN' },
    { name: 'Mathis Villaret', github: 'https://github.com/Mathis-14' },
    { name: 'Eliott Valette', github: 'https://github.com/eliottvalette' }
  ]
}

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
