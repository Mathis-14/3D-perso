type PlotlyBinaryArray = {
  dtype: string
  bdata: string
  shape?: string
}

function isPlotlyBinaryArray(value: unknown): value is PlotlyBinaryArray {
  if (typeof value !== 'object' || value === null) return false
  return 'dtype' in value && 'bdata' in value
}

function decodeFloat64Array(bdata: string): Float64Array {
  const binary = atob(bdata)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new Float64Array(bytes.buffer)
}

function reshape(rows: number, cols: number, values: Float64Array): number[][] {
  const grid: number[][] = []
  for (let row = 0; row < rows; row += 1) {
    const start = row * cols
    grid.push(Array.from(values.slice(start, start + cols)))
  }
  return grid
}

/** Decode Plotly JSON binary `x`/`y`/`z` buffers for the GL3D dist bundle. */
export function decodePlotlyBinary(value: unknown): unknown {
  if (!isPlotlyBinaryArray(value)) return value
  if (value.dtype !== 'f8') return value

  const values = decodeFloat64Array(value.bdata)
  if (!value.shape) return Array.from(values)

  const [rowsRaw, colsRaw] = value.shape.split(',')
  const rows = Number(rowsRaw)
  const cols = Number(colsRaw)
  if (!Number.isFinite(rows) || !Number.isFinite(cols) || rows <= 0 || cols <= 0) {
    return Array.from(values)
  }

  return reshape(rows, cols, values)
}

/** Normalize surface trace arrays so Plotly calc/autorange runs reliably. */
export function decodeSurfaceData(data: Record<string, unknown>[]): Record<string, unknown>[] {
  return data.map((trace) => {
    if (trace.type !== 'surface') return trace
    return {
      ...trace,
      x: decodePlotlyBinary(trace.x),
      y: decodePlotlyBinary(trace.y),
      z: decodePlotlyBinary(trace.z),
    }
  })
}

function flattenNumbers(value: unknown): number[] {
  if (typeof value === 'number' && Number.isFinite(value)) return [value]
  if (!Array.isArray(value)) return []
  return value.flatMap(flattenNumbers)
}

function paddedRange(min: number, max: number, padRatio = 0.04): [number, number] {
  const span = Math.max(max - min, 1e-6)
  const pad = span * padRatio
  return [min - pad, max + pad]
}

/** Derive tight scene axis ranges from decoded surface coordinates. */
export function surfaceAxisRanges(data: Record<string, unknown>[]): {
  x: [number, number]
  y: [number, number]
  z: [number, number]
} {
  const trace = data.find((item) => item.type === 'surface')
  const xs = flattenNumbers(trace?.x)
  const ys = flattenNumbers(trace?.y)
  const zs = flattenNumbers(trace?.z)

  if (xs.length === 0 || ys.length === 0 || zs.length === 0) {
    return { x: [-1, 1], y: [0, 12], z: [0, 12] }
  }

  return {
    x: paddedRange(Math.min(...xs), Math.max(...xs)),
    y: paddedRange(Math.min(...ys), Math.max(...ys)),
    z: paddedRange(Math.min(...zs), Math.max(...zs)),
  }
}

/** Normalize surface trace coordinates for balanced 3D framing (axis labels hidden in UI). */
export function normalizeSurfaceForDisplay(data: Record<string, unknown>[]): Record<string, unknown>[] {
  const VISUAL_SPAN = 12

  return data.map((trace) => {
    if (trace.type !== 'surface') return trace

    const x = decodePlotlyBinary(trace.x)
    const yRaw = decodePlotlyBinary(trace.y)
    const zRaw = decodePlotlyBinary(trace.z)

    if (!Array.isArray(yRaw) || !Array.isArray(zRaw)) {
      return { ...trace, x, y: yRaw, z: zRaw }
    }

    const yValues = yRaw.filter((v): v is number => typeof v === 'number')
    const zGrid = zRaw as number[][]
    const zFlat = zGrid.flat().filter((v): v is number => typeof v === 'number')

    if (yValues.length === 0 || zFlat.length === 0) {
      return { ...trace, x, y: yRaw, z: zRaw }
    }

    const zMin = Math.min(...zFlat)
    const zMax = Math.max(...zFlat)
    const zSpan = Math.max(zMax - zMin, 1e-6)

    const yStep = yValues.length > 1 ? VISUAL_SPAN / (yValues.length - 1) : 0
    const y = yValues.map((_, index) => index * yStep)

    const z = zGrid.map((row) =>
      row.map((value) => (typeof value === 'number' ? ((value - zMin) / zSpan) * VISUAL_SPAN : value)),
    )

    return {
      ...trace,
      x,
      y,
      z,
      surfacecolor: zGrid,
      cmin: zMin,
      cmax: zMax,
    }
  })
}
