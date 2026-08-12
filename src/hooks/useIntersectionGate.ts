import { useEffect, useState, type RefObject } from 'react'

const DEFAULT_THRESHOLD = 0.08

/** True when `root` intersects the viewport (or a scrollport ancestor). */
export function useIntersectionGate(
  rootRef: RefObject<Element | null>,
  threshold = DEFAULT_THRESHOLD,
): boolean {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry?.isIntersecting ?? false)
      },
      { threshold },
    )

    observer.observe(root)
    return () => observer.disconnect()
  }, [rootRef, threshold])

  return visible
}
