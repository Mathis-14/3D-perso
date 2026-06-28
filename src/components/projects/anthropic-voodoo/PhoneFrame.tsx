'use client'

import { useCallback, useEffect, useState } from 'react'

const GAME_W = 360
const GAME_H = 640
const PHONE_SIDE = 12
const PHONE_TOP = 8
const PHONE_BOTTOM = 8
const PHONE_W = GAME_W + 2 * PHONE_SIDE
const PHONE_H = GAME_H + PHONE_TOP + PHONE_BOTTOM

interface PhoneFrameProps {
  src: string
  title?: string
  badge?: string
  className?: string
}

export function PhoneFrame({ src, title = 'Playable', badge, className }: PhoneFrameProps) {
  const [containerEl, setContainerEl] = useState<HTMLDivElement | null>(null)
  const [scale, setScale] = useState(1)

  const containerRef = useCallback((el: HTMLDivElement | null) => {
    setContainerEl(el)
  }, [])

  useEffect(() => {
    if (!containerEl) return
    const measure = () => {
      const { width: w, height: h } = containerEl.getBoundingClientRect()
      if (!w || !h) return
      const next = Math.max(0.1, Math.min(w / PHONE_W, h / PHONE_H))
      setScale((prev) => (Math.abs(prev - next) > 0.001 ? next : prev))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(containerEl)
    return () => ro.disconnect()
  }, [containerEl])

  const scaledW = PHONE_W * scale
  const scaledH = PHONE_H * scale

  return (
    <div ref={containerRef} className={className} data-phone-frame-host>
      {/* Sized to visual bounds so grid/flex centering stays correct at any scale */}
      <div
        style={{
          width: scaledW,
          height: scaledH,
          position: 'relative',
          overflow: 'hidden',
          flexShrink: 0
        }}
      >
        <div
          style={{
            width: PHONE_W,
            height: PHONE_H,
            transform: `scale(${scale})`,
            transformOrigin: 'top left'
          }}
        >
          <PhoneBody src={src} title={title} badge={badge} />
        </div>
      </div>
    </div>
  )
}

function PhoneBody({ src, title, badge }: { src: string; title: string; badge?: string }) {
  return (
    <div
      data-slot="phone-body"
      style={{
        width: PHONE_W,
        height: PHONE_H,
        position: 'relative',
        background: 'linear-gradient(160deg, #2e2e30 0%, #1a1a1c 100%)',
        borderRadius: 50,
        boxShadow: '0 0 0 1px rgba(0,0,0,0.3), 0 40px 90px -25px rgba(0,0,0,0.55)'
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: PHONE_TOP,
          left: PHONE_SIDE,
          width: GAME_W,
          height: GAME_H,
          borderRadius: 32,
          overflow: 'hidden',
          background: '#000',
          zIndex: 0
        }}
      >
        <iframe
          src={src}
          title={title}
          style={{
            width: GAME_W,
            height: GAME_H,
            border: 'none',
            display: 'block'
          }}
          allow="autoplay; fullscreen"
          loading="lazy"
        />
      </div>
      {badge ? (
        <div
          style={{
            position: 'absolute',
            bottom: PHONE_BOTTOM + 12,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 30,
            padding: '4px 10px',
            borderRadius: 999,
            background: 'rgba(250, 80, 15, 0.92)',
            color: '#fff',
            fontSize: 9,
            fontWeight: 600,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap'
          }}
        >
          {badge}
        </div>
      ) : null}
    </div>
  )
}
