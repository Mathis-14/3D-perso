// Pure data for CVI showroom panels — importable from Server or Client.

export type CviPanelKind = 'surface-model' | 'btc-plot' | 'calibration' | 'method' | 'about'

export interface CviDesktopIcon {
  id: string
  label: string
  iconSrc: string
  panelId: string
}

export interface CviPlot {
  id: string
  title: string
  image: string
  caption: string
}

export interface CviStat {
  label: string
  value: string
}

export interface CviPanel {
  id: string
  title: string
  kind: CviPanelKind
  width: number
  height: number
  plots?: CviPlot[]
  body?: string[]
  stats?: CviStat[]
  bullets?: string[]
}

export const CVI_SOURCE = 'https://github.com/Mathis-14/vol-surface-cvi'

const PLOT = (name: string) => `/projects/cvi/plots/${name}`

export const cviDesktopIcons: CviDesktopIcon[] = [
  { id: 'surface-model', label: 'Surface', iconSrc: '/projects/cvi/icons/surface.svg', panelId: 'surface-model' },
  { id: 'btc-plot', label: 'BTC Plots', iconSrc: '/projects/cvi/icons/chart.svg', panelId: 'btc-plot' },
  { id: 'calibration', label: 'Calibrate', iconSrc: '/projects/cvi/icons/calibrate.svg', panelId: 'calibration' },
  { id: 'method', label: 'Method', iconSrc: '/projects/cvi/icons/method.svg', panelId: 'method' },
  { id: 'about', label: 'CVI', iconSrc: '/projects/cvi/icons/about.svg', panelId: 'about' }
]

export const cviPanels: CviPanel[] = [
  {
    id: 'surface-model',
    title: 'Implied Volatility Surface',
    kind: 'surface-model',
    width: 540,
    height: 400,
    plots: [
      {
        id: 'surface-3d',
        title: '3D surface (BTC)',
        image: PLOT('btc_surface_3d.png'),
        caption:
          'Matplotlib 3D implied volatility surface after CVI calibration — non-parametric fit across strikes and expiries.'
      },
      {
        id: 'shape-fn',
        title: 'Shape function v(z)/v*',
        image: PLOT('btc_shape_function.png'),
        caption: 'Normalized variance shape across expiries — cubic B-spline in log-moneyness.'
      }
    ]
  },
  {
    id: 'btc-plot',
    title: 'Market Fit Gallery',
    kind: 'btc-plot',
    width: 520,
    height: 420,
    plots: [
      {
        id: 'vol-fit',
        title: 'Fit vs mid quotes',
        image: PLOT('btc_vol_fit.png'),
        caption: 'Weighted least squares to mid variance with bid/ask slack penalties.'
      },
      {
        id: 'total-var',
        title: 'Total variance T·v(z)',
        image: PLOT('btc_total_variance.png'),
        caption: 'Calendar-spread-free total variance slices by expiry.'
      },
      {
        id: 'spline-shape',
        title: 'Spline derivatives',
        image: PLOT('btc_spline_shape.png'),
        caption: 'v, v′, v″ along normalized moneyness — convexity regularization visible in curvature.'
      },
      {
        id: 'pdf',
        title: 'Risk-neutral PDF',
        image: PLOT('btc_pdf.png'),
        caption: 'Butterfly arbitrage margin — density stays non-negative after linearized constraints.'
      }
    ]
  },
  {
    id: 'calibration',
    title: 'Calibration Report',
    kind: 'calibration',
    width: 480,
    height: 360,
    stats: [
      { label: 'Asset', value: 'BTC options' },
      { label: 'Solver', value: 'CVXPY · pure QP' },
      { label: 'Basis', value: 'Cubic B-spline in z' },
      { label: 'Objective', value: 'WLS + bid/ask slacks' },
      { label: 'Regularization', value: 'Total-variation on convexity' },
      { label: 'Arbitrage', value: 'Calendar · butterfly · Lee tails' }
    ],
    body: [
      'Each calibration pass builds a convex quadratic program. Butterfly conditions linearize around the previous iterate; the solver re-solves until convergence.',
      'Variance positivity, tail slopes, and no-calendar-spread constraints keep the surface arbitrage-aware for production-style quoting.'
    ]
  },
  {
    id: 'method',
    title: 'CVI Method',
    kind: 'method',
    width: 460,
    height: 380,
    bullets: [
      'Implied variance v = σ² per expiry as a cubic B-spline in normalized log-moneyness z = log(K/F) / (σ*√T).',
      'Optimize B-spline weights so v(z) remains a linear functional of QP variables — no SOCP/SDP atoms.',
      'Soft penalties for crossing bid/ask via slack variables; optional TV-style regularization on convexity.',
      'Constraints: variance positivity, linear tails, no calendar spread on T·v, Lee tail bounds, no butterfly on RN density.',
      'Reference: Fabrice Deschâtres, Convex Volatility Interpolation (Risk, Cutting Edge, Feb 2026).'
    ]
  },
  {
    id: 'about',
    title: 'CVI — Convex Volatility Interpolation',
    kind: 'about',
    width: 440,
    height: 320,
    body: [
      'Python implementation of arbitrage-aware implied volatility surface fitting with pure quadratic programming.',
      'Built for quant research workflows: load SPY/BTC/ETH chains, calibrate with CVXPY, export Matplotlib and Plotly surfaces.',
      'Stack: Python ≥3.11, NumPy/SciPy B-splines, CVXPY QP solvers, pandas market data, Matplotlib + Plotly viz.'
    ]
  }
]

export function getCviPanel(id: string): CviPanel | undefined {
  return cviPanels.find((p) => p.id === id)
}
