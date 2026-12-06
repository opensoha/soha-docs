'use client'

import { useState } from 'react'
import type { Locale } from '../i18n'
import { marketingCopy } from './copy'
import styles from './marketing.module.css'

const LEFT_Y = [46, 122, 198, 274]
const RIGHT_Y = [46, 122, 198, 274]
const CENTER_Y = 160

export function ArchitectureTopology({ locale }: { locale: Locale }) {
  const copy = marketingCopy[locale].topology
  const [focusIdx, setFocusIdx] = useState(0)
  const activeFocus = copy.focuses[focusIdx]

  return (
    <div className={styles.topologyWrap}>
      <div className={styles.topologyControls}>
        <div className={styles.focusPills} role="tablist" aria-label={copy.heading}>
          {copy.focuses.map((focus, idx) => (
            <button
              key={focus.id}
              type="button"
              role="tab"
              aria-selected={focusIdx === idx}
              className={styles.focusPill}
              onClick={() => setFocusIdx(idx)}
            >
              <span className={styles.focusPillDot} aria-hidden="true" />
              <span>{focus.label}</span>
            </button>
          ))}
        </div>
        <p className={styles.topologySummary}>{activeFocus.summary}</p>
      </div>

      <div className={styles.topologyCanvas}>
        <div className={styles.topologyColumn}>
          <div className={styles.topologyColLabel}>{copy.leftTitle}</div>
          <div className={styles.topologyNodeList}>
            {copy.leftNodes.map((node, idx) => {
              const active = activeFocus.activeLeft.includes(idx)
              return (
                <div
                  key={node.name}
                  className={`${styles.topologyNode} ${active ? styles.topologyNodeActive : ''}`}
                >
                  <strong>{node.name}</strong>
                  <span>{node.sub}</span>
                </div>
              )
            })}
          </div>
        </div>

        <svg
          className={styles.topologyBeams}
          viewBox="0 0 120 320"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {LEFT_Y.map((y, idx) => {
            const active = activeFocus.activeLeft.includes(idx)
            const d = `M 0 ${y} C 56 ${y}, 64 ${CENTER_Y}, 120 ${CENTER_Y}`
            return (
              <g key={`left-${y}`}>
                <path d={d} className={styles.beamBase} />
                {active && (
                  <path
                    d={d}
                    className={styles.beamActive}
                    style={{ animationDelay: `${idx * 0.35}s` }}
                  />
                )}
              </g>
            )
          })}
        </svg>

        <div className={styles.topologyHub}>
          <div className={styles.topologyHubGlow} aria-hidden="true" />
          <div className={styles.topologyHubMark}>
            <img src="/logo.svg" alt="" width="34" height="34" />
            <div>
              <strong>{copy.centerTitle}</strong>
              <span>{copy.centerSub}</span>
            </div>
          </div>
          <div className={styles.topologyHubPills}>
            {copy.centerPills.map((pill) => {
              const lit = activeFocus.centerTags.includes(pill)
              return (
                <span
                  key={pill}
                  className={`${styles.hubPill} ${lit ? styles.hubPillActive : ''}`}
                >
                  {pill}
                </span>
              )
            })}
          </div>
        </div>

        <svg
          className={styles.topologyBeams}
          viewBox="0 0 120 320"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {RIGHT_Y.map((y, idx) => {
            const active = activeFocus.activeRight.includes(idx)
            const d = `M 0 ${CENTER_Y} C 56 ${CENTER_Y}, 64 ${y}, 120 ${y}`
            return (
              <g key={`right-${y}`}>
                <path d={d} className={styles.beamBase} />
                {active && (
                  <path
                    d={d}
                    className={styles.beamActive}
                    style={{ animationDelay: `${0.2 + idx * 0.3}s` }}
                  />
                )}
              </g>
            )
          })}
        </svg>

        <div className={styles.topologyColumn}>
          <div className={styles.topologyColLabel}>{copy.rightTitle}</div>
          <div className={styles.topologyNodeList}>
            {copy.rightNodes.map((node, idx) => {
              const active = activeFocus.activeRight.includes(idx)
              return (
                <div
                  key={node.name}
                  className={`${styles.topologyNode} ${active ? styles.topologyNodeActive : ''}`}
                >
                  <strong>{node.name}</strong>
                  <span>{node.sub}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
