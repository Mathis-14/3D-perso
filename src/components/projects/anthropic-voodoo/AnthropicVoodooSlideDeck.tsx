'use client'

import { PhoneFrame } from './PhoneFrame'
import { anthropicFeaturedPlayables } from './anthropicVoodooContent'
import styles from './AnthropicVoodooCaseStudy.module.css'

export function AnthropicVoodooSlideDeck() {
  return (
    <div className={styles.deckStage} role="region" aria-label="Anthropic x Voodoo playable showcase">
      <div className={styles.playablesOnly}>
        {anthropicFeaturedPlayables.map((playable) => (
          <div key={playable.id} className={styles.playableCard}>
            <div className={styles.playableCardLabel}>{playable.title}</div>
            <div className={styles.playableCardPhone}>
              <div className={styles.phoneGlowSmall} aria-hidden />
              <PhoneFrame
                className={styles.phoneFrameFill}
                src={playable.src}
                title={playable.title}
                badge={playable.badge}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
