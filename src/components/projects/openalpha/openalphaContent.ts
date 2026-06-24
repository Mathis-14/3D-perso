// Pure data for OpenAlpha showroom panels — importable from Server or Client.

export type OpenAlphaPanelKind = 'dashboard' | 'chat' | 'quant' | 'feeds' | 'about'

export interface OpenAlphaDesktopIcon {
  id: string
  label: string
  iconSrc: string
  panelId: string
}

export interface OpenAlphaScreenshot {
  id: string
  title: string
  image: string
  caption: string
}

export interface OpenAlphaChatMessage {
  from: string
  text: string
  time: string
}

export interface OpenAlphaStat {
  label: string
  value: string
}

export interface OpenAlphaFeed {
  id: string
  name: string
  category: string
  icon: string
  blurb: string
}

export interface OpenAlphaPanel {
  id: string
  title: string
  kind: OpenAlphaPanelKind
  width: number
  height: number
  screenshots?: OpenAlphaScreenshot[]
  messages?: OpenAlphaChatMessage[]
  feeds?: OpenAlphaFeed[]
  body?: string[]
  stats?: OpenAlphaStat[]
  heroImage?: string
}

export const OPENALPHA_SOURCE = 'https://github.com/Mathis-14/openalpha'

const ASSET = '/projects/openalpha'

export const openalphaDesktopIcons: OpenAlphaDesktopIcon[] = [
  { id: 'dashboard', label: 'Dashboard', iconSrc: `${ASSET}/icons/window.svg`, panelId: 'dashboard' },
  { id: 'ai-agent', label: 'AI Agent', iconSrc: `${ASSET}/icons/file.svg`, panelId: 'ai-agent' },
  { id: 'vol-surface', label: 'Vol Surface', iconSrc: `${ASSET}/brand/quant-alpha-logo.svg`, panelId: 'vol-surface' },
  { id: 'data-feeds', label: 'Data Feeds', iconSrc: `${ASSET}/icons/globe.svg`, panelId: 'data-feeds' },
  { id: 'about', label: 'OpenAlpha', iconSrc: `${ASSET}/brand/openalpha-logo.svg`, panelId: 'about' }
]

export const openalphaPanels: OpenAlphaPanel[] = [
  {
    id: 'dashboard',
    title: 'Market Dashboard',
    kind: 'dashboard',
    width: 540,
    height: 400,
    screenshots: [
      {
        id: 'stock',
        title: 'Equity workspace',
        image: `${ASSET}/screens/stock-dashboard.png`,
        caption: 'Multi-asset equity view with live quotes, sector heatmaps, and position-level drill-down.'
      },
      {
        id: 'macro',
        title: 'Macro overview',
        image: `${ASSET}/screens/macro-dashboard.png`,
        caption: 'Cross-asset macro panel — rates, commodities, and FX in a single intelligence layer.'
      }
    ]
  },
  {
    id: 'ai-agent',
    title: 'AI Research Agent',
    kind: 'chat',
    width: 440,
    height: 380,
    messages: [
      {
        from: 'You',
        text: 'Summarize BTC implied vol skew vs 30d realized — any regime shift?',
        time: '14:02'
      },
      {
        from: 'OpenAlpha Agent',
        text: '30d IV premium widened +2.1 vol pts overnight. Put wing steepening suggests hedging demand; realized still trailing at 41%.',
        time: '14:02'
      },
      {
        from: 'OpenAlpha Agent',
        text: 'Suggested follow-up: open vol-surface workspace for BTC calibration and compare to fitted spline from last session.',
        time: '14:03'
      },
      {
        from: 'System',
        text: 'Agent routed to quant module — surface snapshot attached.',
        time: '14:03'
      }
    ]
  },
  {
    id: 'vol-surface',
    title: 'Volatility Surface Lab',
    kind: 'quant',
    width: 520,
    height: 420,
    heroImage: `${ASSET}/screens/quant-alpha-workspace.png`,
    stats: [
      { label: 'Model', value: 'Non-parametric spline' },
      { label: 'Calibration', value: 'SVI + arbitrage checks' },
      { label: 'Outputs', value: 'Greeks · scenario P&L' },
      { label: 'Interface', value: '3D surface + 2D slices' },
      { label: 'Assets', value: 'Equities · crypto · commodities' },
      { label: 'Stack', value: 'Next.js · Python quant core' }
    ],
    body: [
      'Interactive quant workspace for fitting implied volatility surfaces, inspecting smile dynamics, and stress-testing option structures.',
      'Built-in calibration pipeline connects market data feeds to the surface engine — no context switching between terminal and spreadsheet.'
    ]
  },
  {
    id: 'data-feeds',
    title: 'Data Feed Aggregator',
    kind: 'feeds',
    width: 480,
    height: 400,
    feeds: [
      {
        id: 'equities',
        name: 'Equity & ETF',
        category: 'Markets',
        icon: `${ASSET}/icons/window.svg`,
        blurb: 'Real-time and delayed equity quotes with corporate actions and fundamentals overlay.'
      },
      {
        id: 'crypto',
        name: 'Digital assets',
        category: 'Crypto',
        icon: `${ASSET}/icons/bitcoin.svg`,
        blurb: 'Spot and derivatives marks for major crypto pairs with vol surface hooks.'
      },
      {
        id: 'commodities',
        name: 'Commodities',
        category: 'Macro',
        icon: `${ASSET}/icons/gold.svg`,
        blurb: 'Metals, energy, and ags — unified schema for cross-asset macro dashboards.'
      },
      {
        id: 'onchain',
        name: 'On-chain metrics',
        category: 'Alt data',
        icon: `${ASSET}/icons/ethereum.svg`,
        blurb: 'Supplementary chain signals layered into the agent context window.'
      }
    ]
  },
  {
    id: 'about',
    title: 'OpenAlpha',
    kind: 'about',
    width: 460,
    height: 340,
    body: [
      'Financial intelligence platform — one surface for market data, AI-assisted research, and quant tooling.',
      'Aggregates heterogeneous feeds into a coherent workspace. The built-in agent reasons over live context; the quant module handles volatility surface calibration and option analysis without leaving the app.',
      'Designed for practitioners who want terminal-grade density with modern UX — clean layouts, fast iteration, orange-accented clarity.'
    ]
  }
]

export function getOpenAlphaPanel(id: string): OpenAlphaPanel | undefined {
  return openalphaPanels.find((p) => p.id === id)
}
