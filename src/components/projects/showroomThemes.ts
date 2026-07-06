export const SHOWROOM_THEME_IDS = ['distral', 'p2', 'p3', 'p4', 'p5'] as const

export type ShowroomThemeId = (typeof SHOWROOM_THEME_IDS)[number]

export const SHOWROOM_THEMES = {
  distral: {
    background: '#0a0a0c',
    accentBg: '#0a0a0c',
    fadeFrom: 'rgba(255, 250, 245, 0.14)'
  },
  p2: {
    background: '#fffaf5',
    accentBg: '#faf6f0',
    fadeFrom: 'rgba(10, 10, 12, 0.18)'
  },
  p3: {
    background: '#0c0b12',
    accentBg: '#12101a',
    fadeFrom: 'rgba(37, 99, 235, 0.14)'
  },
  p4: {
    background: '#fafcff',
    accentBg: '#f4f8ff',
    fadeFrom: 'rgba(255, 250, 245, 0.2)'
  },
  p5: {
    background: '#0a0a0c',
    accentBg: '#0a0a0c',
    fadeFrom: 'rgba(250, 252, 255, 0.12)'
  }
} as const satisfies Record<
  ShowroomThemeId,
  { background: string; accentBg: string; fadeFrom: string }
>
