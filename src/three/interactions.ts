import { Vector2 } from 'three'

export interface PointerState {
  current: Vector2
  target: Vector2
  dispose: () => void
}

export function createPointerState(canvas: HTMLCanvasElement): PointerState {
  const current = new Vector2(0, 0)
  const target = new Vector2(0, 0)

  const handlePointerMove = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2
    target.y = -(((event.clientY - rect.top) / rect.height - 0.5) * 2)
  }

  const handlePointerLeave = () => {
    target.set(0, 0)
  }

  canvas.addEventListener('pointermove', handlePointerMove, { passive: true })
  canvas.addEventListener('pointerleave', handlePointerLeave)

  return {
    current,
    target,
    dispose: () => {
      canvas.removeEventListener('pointermove', handlePointerMove)
      canvas.removeEventListener('pointerleave', handlePointerLeave)
    }
  }
}
