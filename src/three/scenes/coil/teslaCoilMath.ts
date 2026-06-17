export function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v
}

export function smoothstep01(v: number, a: number, b: number) {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
