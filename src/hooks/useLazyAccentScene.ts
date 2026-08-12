import { useEffect, type RefObject } from 'react'
import { PerspectiveCamera } from 'three'

const DEFAULT_THRESHOLD = 0.08

type AccentScene = { dispose: () => void }

type UseLazyAccentSceneOptions = {
  reduced: boolean
  threshold?: number
}

/** Create accent WebGL on viewport enter; dispose on leave and unmount. Skips when reduced motion. */
export function useLazyAccentScene(
  rootRef: RefObject<Element | null>,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  createScene: (canvas: HTMLCanvasElement, camera: PerspectiveCamera) => AccentScene,
  { reduced, threshold = DEFAULT_THRESHOLD }: UseLazyAccentSceneOptions,
) {
  useEffect(() => {
    if (reduced) return
    const canvas = canvasRef.current
    const root = rootRef.current
    if (!canvas || !root) return

    let cleanup: (() => void) | undefined

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          if (!cleanup) {
            const camera = new PerspectiveCamera(50, 1, 0.1, 100)
            const accent = createScene(canvas, camera)
            cleanup = accent.dispose
          }
          return
        }
        cleanup?.()
        cleanup = undefined
      },
      { threshold },
    )

    observer.observe(root)

    return () => {
      observer.disconnect()
      cleanup?.()
    }
  }, [reduced, rootRef, canvasRef, createScene, threshold])
}
