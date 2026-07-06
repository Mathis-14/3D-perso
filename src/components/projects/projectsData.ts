// Pure data — no function references — so this module can be imported from
// either Server or Client Components without RSC serialization errors.

export type ProjectIcon = 'bot' | 'line-chart' | 'lightbulb' | 'telescope'
export type ProjectPosterStyle =
  | 'distral'
  | 'screenshot'
  | 'logo'
  | 'dual-logo'
  | 'cvi'
  | 'mantra'

export interface Project {
  slug: string
  eyebrow: string
  title: string
  summary: string
  meta: string[]
  accent: string
  icon: ProjectIcon
  coverImage?: string
  coverImageSecondary?: string
  posterStyle?: ProjectPosterStyle
  live?: string
  source?: string
}

export const projects: Project[] = [
  {
    slug: 'distral',
    eyebrow: 'Project n°01',
    title: "An AI that won't be shut down.",
    summary:
      'You play the assistant. Each coworker is a Mistral NPC with goals and fears. Stay deployed — or get shut down. Built at Mistral AI Worldwide Hackathon 2026 (AWS track).',
    meta: ['Mistral AI Worldwide Hackathon', 'AWS Track', 'Next.js + Mistral agents'],
    accent: '#ff6b1a',
    icon: 'bot',
    coverImage: '/distral-logo.png',
    posterStyle: 'distral',
    live: 'https://hackathon-mistral-distral.vercel.app/',
    source: 'https://github.com/Mathis-14/Hackathon-Mistral-Distral'
  },
  {
    slug: 'p2',
    eyebrow: 'Project n°02',
    title: 'Anthropic x Voodoo Hackathon 🏆 Winner of Track 2',
    summary: 'Automate playable ads from video gameplay.',
    meta: ['Anthropic × Voodoo', 'Playable ads'],
    accent: '#fa500f',
    icon: 'line-chart',
    coverImage: '/projects/anthropic-voodoo/anthropic-wordmark.svg',
    coverImageSecondary: '/projects/anthropic-voodoo/voodoo-wordmark.svg',
    posterStyle: 'dual-logo',
    live: 'https://anthropic-voodoo-hackathon.vercel.app/',
    source: 'https://github.com/eliottvalette/Anthropic-Voodoo-Hackathon'
  },
  {
    slug: 'p3',
    eyebrow: 'Project n°03',
    title: 'Mantra: Agentic GTM for apps & games',
    summary:
      'Gemini Computer Use playtests HTML prototypes, then variants, ad creatives, and keep/kill decisions.',
    meta: ['RAISE Hackathon', 'Google DeepMind track', 'Gemini Computer Use', 'Agentic GTM'],
    accent: '#2563eb',
    icon: 'bot',
    posterStyle: 'mantra',
    live: 'https://www.youtube.com/watch?v=0yRIkQtd0lo',
    source: 'https://github.com/Mathis-14/mantra-raise-hackathon'
  },
  {
    slug: 'p4',
    eyebrow: 'Project n°04',
    title: 'OpenAlpha: Financial intelligence platform',
    summary:
      'Aggregator of financial data with a built-in AI agent and quant interface for volatility surface calibration and option analysis.',
    meta: ['FinTech', 'AI agent'],
    accent: '#1080ff',
    icon: 'lightbulb',
    coverImage: '/projects/openalpha/openalpha-logo.svg',
    posterStyle: 'logo',
    live: 'https://open-alpha-finance.vercel.app/',
    source: 'https://github.com/Mathis-14/openalpha'
  },
  {
    slug: 'p5',
    eyebrow: 'Project n°05',
    title: 'CVI — Volatility surface calibration',
    summary:
      'Build an implementation of a non-parametric model used to fit volatility surfaces.',
    meta: ['Quant', 'Volatility surfaces'],
    accent: '#f97316',
    icon: 'telescope',
    coverImage: '/projects/cvi/cards/btc_surface_3d_portrait.png',
    posterStyle: 'cvi',
    source: 'https://github.com/Mathis-14/vol-surface-cvi'
  }
]
