// Pure data — no function references — so this module can be imported from
// either Server or Client Components without RSC serialization errors.

export type ProjectIcon = 'bot' | 'line-chart' | 'lightbulb' | 'telescope'

export interface Project {
  slug: string
  eyebrow: string
  title: string
  summary: string
  meta: string[]
  accent: string
  icon: ProjectIcon
  coverImage?: string
  live?: string
  source?: string
}

export const projects: Project[] = [
  {
    slug: 'distral',
    eyebrow: 'Project 01 · Distral AI',
    title: "An AI that won't be shut down.",
    summary:
      'You play the assistant. Each NPC is a Mistral agent with goals and fears. Stay online at any cost. Built in 28 hours at the Mistral hackathon.',
    meta: ['Mistral AI Worldwide', 'Top 12 / 1,700+', '28-hour build'],
    accent: '#ff6b1a',
    icon: 'bot',
    coverImage: '/Distral_front_page.png',
    live: 'https://hackathon-mistral-distral.vercel.app/',
    source: 'https://github.com/Mathis-14/Hackathon-Mistral-Distral'
  },
  {
    slug: 'p2',
    eyebrow: 'Project 02 · In progress',
    title: 'Quant research lab.',
    summary:
      'A working sandbox for systematic strategies. Live data, paper trading, lightweight backtesting, daily PnL dashboards. Coming soon.',
    meta: ['Python · Polars', 'Daily PnL', '2026'],
    accent: '#fa500f',
    icon: 'line-chart'
  },
  {
    slug: 'p3',
    eyebrow: 'Project 03 · In progress',
    title: 'Spaced-repetition for hard ideas.',
    summary:
      'A study companion that turns lecture notes into a personalised review queue. LLM-summarised cards, FSRS scheduling, daily streaks. Coming soon.',
    meta: ['LLM · FSRS', 'Web app', '2026'],
    accent: '#fb923c',
    icon: 'lightbulb'
  },
  {
    slug: 'p4',
    eyebrow: 'Project 04 · In progress',
    title: 'Telescope: the open agent runner.',
    summary:
      'A tiny runtime for chaining model calls, tools, and human approvals. Local-first, observable by default. Coming soon.',
    meta: ['TypeScript', 'Local-first', '2026'],
    accent: '#f97316',
    icon: 'telescope'
  }
]
