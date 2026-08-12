'use client'

import { isImagePreloaded } from '@/components/showroomPrefetch'
import styles from './DistralCaseStudy.module.css'

type DistralSceneImageProps = {
  src: string
  alt: string
}

/** Renders a scene screenshot — parent must preload before mount. */
export function DistralSceneImage({ src, alt }: DistralSceneImageProps) {
  return (
    <div className={styles.sceneImageWrap}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className={styles.sceneImage}
        width={640}
        height={360}
        decoding="sync"
        draggable={false}
        data-preloaded={isImagePreloaded(src) ? 'true' : 'false'}
      />
    </div>
  )
}
