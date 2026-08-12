import { CVI_SURFACE_DATA_URL, type CviSurfacePayload } from './cviContent'

let cachedPayload: CviSurfacePayload | null = null
let payloadPromise: Promise<CviSurfacePayload> | null = null

/** Shared loader — warmShowrooms and CviVolSurfacePlot must hit the same cache. */
export function loadCviSurfacePayload(): Promise<CviSurfacePayload> {
  if (cachedPayload) return Promise.resolve(cachedPayload)
  if (payloadPromise) return payloadPromise

  payloadPromise = fetch(CVI_SURFACE_DATA_URL)
    .then((res) => {
      if (!res.ok) throw new Error(`Failed to load surface data (${res.status})`)
      return res.json() as Promise<CviSurfacePayload>
    })
    .then((data) => {
      cachedPayload = data
      return data
    })
    .catch((err) => {
      payloadPromise = null
      throw err
    })

  return payloadPromise
}

/** Prefetch Plotly chunk + surface JSON (idempotent). */
export function prefetchCviSurface() {
  void import('./CviPlotlySurface')
  void loadCviSurfacePayload().catch(() => undefined)
}
