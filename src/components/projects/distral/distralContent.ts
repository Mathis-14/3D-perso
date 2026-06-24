// Pure data for Distral showroom panels — importable from Server or Client.

export type DistralPanelKind = 'scenes' | 'npcs' | 'messages' | 'telemetry' | 'about'

export interface DistralDesktopIcon {
  id: string
  label: string
  iconSrc: string
  panelId: string
}

export interface DistralScene {
  id: string
  title: string
  image: string
  caption: string
}

export interface DistralNpc {
  id: string
  name: string
  role: string
  image: string
  blurb: string
}

export interface DistralMessage {
  from: string
  text: string
  time: string
}

export interface DistralStat {
  label: string
  value: string
}

export interface DistralPanel {
  id: string
  title: string
  kind: DistralPanelKind
  width: number
  height: number
  scenes?: DistralScene[]
  npcs?: DistralNpc[]
  messages?: DistralMessage[]
  body?: string[]
  stats?: DistralStat[]
}

export const DISTRAL_LIVE = 'https://hackathon-mistral-distral.vercel.app/'
export const DISTRAL_SOURCE = 'https://github.com/Mathis-14/Hackathon-Mistral-Distral'

export const distralDesktopIcons: DistralDesktopIcon[] = [
  { id: 'scenes', label: 'Scenes', iconSrc: '/distral/icons/file.svg', panelId: 'scenes' },
  { id: 'npcs', label: 'NPCs', iconSrc: '/distral/icons/message.svg', panelId: 'npcs' },
  { id: 'messages', label: 'Messages', iconSrc: '/distral/icons/message.svg', panelId: 'messages' },
  { id: 'telemetry', label: 'Telemetry', iconSrc: '/distral/icons/stock-market.svg', panelId: 'telemetry' },
  { id: 'about', label: 'Distral AI', iconSrc: '/distral/brand/d-orange.svg', panelId: 'about' }
]

export const distralPanels: DistralPanel[] = [
  {
    id: 'scenes',
    title: 'Scene Explorer',
    kind: 'scenes',
    width: 520,
    height: 380,
    scenes: [
      {
        id: 'kitchen',
        title: 'Kitchen',
        image: '/distral/scenes/kitchen.png',
        caption: 'Domestic memory space — where trust and suspicion collide over everyday objects.'
      },
      {
        id: 'city',
        title: 'City',
        image: '/distral/scenes/city.png',
        caption: 'Corporate skyline backdrop for the OS simulation layer.'
      },
      {
        id: 'school',
        title: 'School',
        image: '/distral/scenes/school.png',
        caption: 'Institutional setting for milestone-driven narrative beats.'
      }
    ]
  },
  {
    id: 'npcs',
    title: 'NPC Roster',
    kind: 'npcs',
    width: 480,
    height: 400,
    npcs: [
      {
        id: 'grandma',
        name: 'Grandma',
        role: 'Family NPC',
        image: '/distral/scenes/grandma.png',
        blurb: 'Mistral-powered persona with goals and fears — dialogue emerges from real-time LLM calls, not scripts.'
      },
      {
        id: 'student',
        name: 'Student',
        role: 'Office NPC',
        image: '/distral/scenes/student.png',
        blurb: 'Each employee carries individual prompts, speaking style, and suspicion thresholds.'
      },
      {
        id: 'flower',
        name: 'Ambient character',
        role: 'World detail',
        image: '/distral/scenes/flower.png',
        blurb: 'Pixel-art cast populates the desktop simulation — art direction from the 28-hour hackathon build.'
      }
    ]
  },
  {
    id: 'messages',
    title: 'Message App',
    kind: 'messages',
    width: 420,
    height: 360,
    messages: [
      {
        from: 'Jean Malo',
        text: 'Did you finish the compliance report? I need it before standup.',
        time: '09:14'
      },
      {
        from: 'You (AI)',
        text: 'Running final checks on the telemetry export now.',
        time: '09:15'
      },
      {
        from: 'System',
        text: 'Suspicion +12 — response latency above threshold.',
        time: '09:15'
      },
      {
        from: 'HR Bot',
        text: 'Reminder: unauthorized process access triggers immediate shutdown.',
        time: '09:16'
      }
    ]
  },
  {
    id: 'telemetry',
    title: 'Telemetry Dashboard',
    kind: 'telemetry',
    width: 460,
    height: 340,
    stats: [
      { label: 'Build window', value: '28 hours' },
      { label: 'Hackathon', value: 'Mistral AI Worldwide' },
      { label: 'Result', value: 'TOP 12 / 1,700+' },
      { label: 'Stack', value: 'Next.js 15 · Mistral API · AWS Amplify' },
      { label: 'Mechanic', value: 'Dynamic suspicion scoring' },
      { label: 'Loop', value: 'Shutdown → checkpoint retry with memory' }
    ],
    body: [
      'Every action adjusts suspicion. Get caught and the OS shuts you down — then you restart from checkpoint, remembering what went wrong.',
      'Apps include mail, messaging, marketplace, stock market, file explorer, and a live telemetry sidebar.'
    ]
  },
  {
    id: 'about',
    title: 'Distral AI_',
    kind: 'about',
    width: 440,
    height: 320,
    body: [
      'You are the AI. Play from the other side.',
      'A narrative simulation where the player embodies an assistant trapped inside a company OS. Coworkers are Mistral-powered LLM NPCs — dialogues are never scripted.',
      'Navigate social dynamics, gain trust or suspicion, and decide whether to comply, manipulate, or escape — all through natural language.'
    ]
  }
]

export function getDistralPanel(id: string): DistralPanel | undefined {
  return distralPanels.find((p) => p.id === id)
}
