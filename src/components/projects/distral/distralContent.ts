// Pure data for Distral showroom panels — importable from Server or Client.

import type { ProjectTeam } from '../projectTeam'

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

export const distralTeam: ProjectTeam = {
  members: [
    { name: 'Eliott Valette', github: 'https://github.com/eliottvalette' },
    { name: 'Nicolas Grimaldi', github: 'https://github.com/NgrimaldiN' },
    { name: 'Mathis Villaret', github: 'https://github.com/Mathis-14' }
  ]
}

export const distralDesktopIcons: DistralDesktopIcon[] = [
  { id: 'scenes', label: 'Scenes', iconSrc: '/distral/icons/file.svg', panelId: 'scenes' }
]

export const distralPanels: DistralPanel[] = [
  {
    id: 'scenes',
    title: 'Desktop surfaces',
    kind: 'scenes',
    width: 520,
    height: 380,
    scenes: [
      {
        id: 'desktop-os',
        title: 'Company OS',
        image: '/distral/scenes/readme-desktop-1.png',
        caption:
          'The faux desktop — mail, messaging, marketplace, stock market, files, and telemetry on one draggable workspace.'
      },
      {
        id: 'distral-chat',
        title: 'Distral chat',
        image: '/distral/scenes/readme-desktop-2.png',
        caption:
          'The assistant tab where coworker conversations run through Mistral-powered NPCs with structured game-state output.'
      },
      {
        id: 'suspicion-loop',
        title: 'Suspicion loop',
        image: '/distral/scenes/readme-desktop-3.png',
        caption:
          'Live scoring, shutdown sequences, and checkpoint retries when replies cross suspicion thresholds.'
      }
    ]
  }
]

export function getDistralPanel(id: string): DistralPanel | undefined {
  return distralPanels.find((p) => p.id === id)
}
