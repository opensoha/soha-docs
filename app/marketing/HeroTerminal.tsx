'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { type Locale, withLocale } from '../i18n'
import { CopyCommandButton } from './CopyCommandButton'
import { marketingCopy } from './copy'
import { ArrowRight, RefreshIcon, TerminalIcon } from './icons'
import styles from './marketing.module.css'

export function HeroTerminal({ locale }: { locale: Locale }) {
  const copy = marketingCopy[locale].quickStart
  const [modeIndex, setModeIndex] = useState(0)
  const [visibleLines, setVisibleLines] = useState<number>(copy.modes[0].outputs.length)
  const [runKey, setRunKey] = useState(0)

  const active = copy.modes[modeIndex]

  useEffect(() => {
    if (runKey === 0) {
      setVisibleLines(active.outputs.length)
      return
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setVisibleLines(active.outputs.length)
      return
    }
    setVisibleLines(0)
    const timers: ReturnType<typeof setTimeout>[] = []
    active.outputs.forEach((_, idx) => {
      timers.push(
        setTimeout(() => {
          setVisibleLines(idx + 1)
        }, 200 * (idx + 1)),
      )
    })
    return () => timers.forEach(clearTimeout)
  }, [active.outputs, runKey])

  function selectMode(index: number) {
    setModeIndex(index)
    setRunKey((k) => k + 1)
  }

  return (
    <figure className={styles.terminal} aria-labelledby="quick-start-title">
      <div className={styles.terminalChrome}>
        <div className={styles.terminalTitleGroup}>
          <span className={styles.terminalDots} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <figcaption id="quick-start-title" className={styles.terminalCaption}>
            <TerminalIcon width="14" height="14" />
            <span>{copy.label}</span>
          </figcaption>
        </div>
        <div className={styles.terminalActions}>
          <button
            type="button"
            className={styles.replayBtn}
            onClick={() => setRunKey((k) => k + 1)}
            aria-label={copy.replay}
            title={copy.replay}
          >
            <RefreshIcon width="13" height="13" />
          </button>
          <CopyCommandButton command={active.command} labels={copy} compact />
        </div>
      </div>

      <div className={styles.terminalModeBar} role="tablist" aria-label={copy.label}>
        {copy.modes.map((mode, idx) => (
          <button
            key={mode.id}
            type="button"
            role="tab"
            aria-selected={modeIndex === idx}
            className={styles.terminalModeTab}
            onClick={() => selectMode(idx)}
          >
            {mode.label}
          </button>
        ))}
      </div>

      <div className={styles.terminalBody}>
        <pre className={styles.terminalCode} tabIndex={0}>
          <code>
            {active.command.split('\n').map((line) => (
              <span
                key={line}
                className={line.startsWith(' ') ? styles.continuation : styles.prompt}
              >
                {line}
                {'\n'}
              </span>
            ))}
          </code>
        </pre>

        <div className={styles.terminalOutput} aria-live="polite">
          {active.outputs.map((line, idx) => {
            const shown = idx < visibleLines
            const isSuccess = line.startsWith('✓') || line.includes('200') || line.includes('ready') || line.includes('passing')
            return (
              <div
                key={`${active.id}-${line}`}
                className={`${styles.outputLine} ${shown ? styles.outputVisible : ''} ${isSuccess ? styles.outputSuccess : ''}`}
              >
                {line}
              </div>
            )
          })}
        </div>
      </div>

      <div className={styles.terminalNote}>
        <p>{active.note}</p>
        <Link className={styles.terminalLink} href={withLocale(locale, active.href)}>
          <span>{active.linkLabel}</span>
          <ArrowRight width="14" height="14" />
        </Link>
      </div>
    </figure>
  )
}
