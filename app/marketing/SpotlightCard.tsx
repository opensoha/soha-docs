'use client'

import type { PointerEvent, ReactNode } from 'react'
import styles from './marketing.module.css'

export function SpotlightCard({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  function handleMove(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`)
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`)
  }

  return (
    <div className={`${styles.spotlightCard} ${className}`} onPointerMove={handleMove}>
      {children}
    </div>
  )
}
