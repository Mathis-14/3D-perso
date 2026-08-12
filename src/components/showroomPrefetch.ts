'use client'

import { prefetchCaseStudyChunks } from './projects/lazyCaseStudies'
import { anthropicFeaturedPlayables } from './projects/anthropic-voodoo/anthropicVoodooContent'
import { distralPanels } from './projects/distral/distralContent'
import { mantraSurfaces } from './projects/mantra/mantraContent'
import { openalphaSurfaces } from './projects/openalpha/openalphaContent'
import { prefetchCviSurface } from './projects/cvi/cviSurfaceLoader'

const prefetched = new Set<string>()
const loadedImages = new Set<string>()
const imageLoadPromises = new Map<string, Promise<void>>()

function prefetchHtml(url: string) {
  if (prefetched.has(url)) return
  prefetched.add(url)
  const link = document.createElement('link')
  link.rel = 'prefetch'
  link.href = url
  document.head.appendChild(link)
}

function preloadImageLink(url: string) {
  if (prefetched.has(url)) return
  prefetched.add(url)
  const link = document.createElement('link')
  link.rel = 'preload'
  link.as = 'image'
  link.href = url
  document.head.appendChild(link)
}

export function isImagePreloaded(url: string): boolean {
  return loadedImages.has(url)
}

/** Decode an image fully before display — avoids progressive JPEG/PNG "clipping". */
export function preloadImage(url: string): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve()
  if (loadedImages.has(url)) return Promise.resolve()

  const existing = imageLoadPromises.get(url)
  if (existing) return existing

  preloadImageLink(url)

  const promise = new Promise<void>((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      void (async () => {
        try {
          if ('decode' in img) await img.decode()
        } catch {
          /* decode can fail on some browsers — onload is enough */
        }
        loadedImages.add(url)
        resolve()
      })()
    }
    img.onerror = () => {
      loadedImages.add(url)
      resolve()
    }
    img.src = url
  })

  imageLoadPromises.set(url, promise)
  prefetched.add(url)
  return promise
}

/** Idempotent prefetch coordinator — case-study JS, screenshots, playables, CVI surface. */
export function warmShowrooms() {
  prefetchCaseStudyChunks()
  prefetchShowroomAssets()
  prefetchCviSurface()
}

/** Warm playable HTML + showcase images during late charge / detonation. */
export function prefetchShowroomAssets() {
  for (const playable of anthropicFeaturedPlayables) {
    prefetchHtml(playable.src)
  }

  for (const panel of distralPanels) {
    for (const scene of panel.scenes ?? []) {
      void preloadImage(scene.image)
    }
  }

  for (const surface of mantraSurfaces) {
    void preloadImage(surface.image)
  }

  for (const surface of openalphaSurfaces) {
    void preloadImage(surface.image)
    if (surface.altImage) void preloadImage(surface.altImage)
  }
}

/** Preload every scene for a Distral panel — call before opening the window. */
export function preloadDistralPanelImages(panelId: string): Promise<void> {
  const panel = distralPanels.find((p) => p.id === panelId)
  const scenes = panel?.scenes ?? []
  if (scenes.length === 0) return Promise.resolve()
  return Promise.all(scenes.map((scene) => preloadImage(scene.image))).then(() => undefined)
}
