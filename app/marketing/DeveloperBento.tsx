'use client'

import { useEffect, useState } from 'react'
import type { Locale } from '../i18n'
import { CopyCommandButton } from './CopyCommandButton'
import { marketingCopy } from './copy'
import { CheckIcon, RefreshIcon } from './icons'
import { SpotlightCard } from './SpotlightCard'
import styles from './marketing.module.css'

export function DeveloperBento({ locale }: { locale: Locale }) {
  const copy = marketingCopy[locale].bento
  const copyLabels = marketingCopy[locale].quickStart
  const [clientIdx, setClientIdx] = useState(0)
  const [pipelineStep, setPipelineStep] = useState(copy.approval.steps.length - 1)
  const [replaying, setReplaying] = useState(false)

  const activeClient = copy.cli.clients[clientIdx]

  useEffect(() => {
    if (!replaying) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setPipelineStep(copy.approval.steps.length - 1)
      setReplaying(false)
      return
    }
    setPipelineStep(0)
    const timers: ReturnType<typeof setTimeout>[] = []
    copy.approval.steps.forEach((_, idx) => {
      if (idx === 0) return
      timers.push(
        setTimeout(() => {
          setPipelineStep(idx)
          if (idx === copy.approval.steps.length - 1) {
            setReplaying(false)
          }
        }, idx * 650),
      )
    })
    return () => timers.forEach(clearTimeout)
  }, [copy.approval.steps, replaying])

  return (
    <div className={styles.bentoGrid}>
      <SpotlightCard className={styles.bentoWide}>
        <div className={styles.bentoHead}>
          <h3>{copy.cli.title}</h3>
          <p>{copy.cli.body}</p>
        </div>

        <div className={styles.mcpSwitcher}>
          <div className={styles.mcpClientTabs} role="tablist" aria-label={copy.cli.title}>
            {copy.cli.clients.map((client, idx) => (
              <button
                key={client.id}
                type="button"
                role="tab"
                aria-selected={clientIdx === idx}
                className={styles.mcpClientTab}
                onClick={() => setClientIdx(idx)}
              >
                {client.label}
              </button>
            ))}
          </div>

          <div className={styles.commandBar}>
            <code>
              <span className={styles.commandDollar}>$ </span>
              {activeClient.command}
            </code>
            <CopyCommandButton command={activeClient.command} labels={copyLabels} compact />
          </div>
          <p className={styles.commandNote}>{activeClient.note}</p>
        </div>
      </SpotlightCard>

      <SpotlightCard className={styles.bentoTall}>
        <div className={styles.bentoHeadRow}>
          <h3>{copy.approval.title}</h3>
          <button
            type="button"
            className={styles.inlineActionBtn}
            onClick={() => setReplaying(true)}
            disabled={replaying}
          >
            <RefreshIcon width="13" height="13" className={replaying ? styles.spin : undefined} />
            <span>{replaying ? copy.approval.running : copy.approval.replay}</span>
          </button>
        </div>
        <p className={styles.bentoSub}>{copy.approval.body}</p>

        <ol className={styles.pipelineList}>
          {copy.approval.steps.map((step, idx) => {
            const reached = idx <= pipelineStep
            const current = idx === pipelineStep && replaying
            return (
              <li
                key={step.stage}
                className={`${styles.pipelineItem} ${reached ? styles.pipelineDone : ''} ${current ? styles.pipelineCurrent : ''}`}
              >
                <span className={styles.pipelineNode} aria-hidden="true">
                  {reached && !current ? <CheckIcon width="11" height="11" /> : idx + 1}
                </span>
                <div className={styles.pipelineContent}>
                  <div className={styles.pipelineTop}>
                    <strong>{step.stage}</strong>
                    <span className={styles.pipelineStatus}>{step.status}</span>
                  </div>
                  <span>{step.detail}</span>
                </div>
              </li>
            )
          })}
        </ol>
      </SpotlightCard>

      <SpotlightCard className={styles.bentoStandard}>
        <div className={styles.bentoHead}>
          <h3>{copy.identity.title}</h3>
          <p>{copy.identity.body}</p>
        </div>
        <ul className={styles.modeList}>
          {copy.identity.modes.map((mode) => (
            <li key={mode.code}>
              <code>{mode.code}</code>
              <span>{mode.desc}</span>
            </li>
          ))}
        </ul>
      </SpotlightCard>

      <SpotlightCard className={styles.bentoStandard}>
        <div className={styles.bentoHead}>
          <h3>{copy.plugins.title}</h3>
          <p>{copy.plugins.body}</p>
        </div>
        <div className={styles.commandBar}>
          <code>
            <span className={styles.commandDollar}>$ </span>
            {copy.plugins.command}
          </code>
          <CopyCommandButton command={copy.plugins.command} labels={copyLabels} compact />
        </div>
        <div className={styles.shapeGrid}>
          {copy.plugins.shapes.map((shape) => (
            <div key={shape.name} className={styles.shapeCell}>
              <code>{shape.name}</code>
              <span>{shape.desc}</span>
            </div>
          ))}
        </div>
      </SpotlightCard>

      <SpotlightCard className={styles.bentoStandard}>
        <div className={styles.bentoHead}>
          <h3>{copy.core.title}</h3>
          <p>{copy.core.body}</p>
        </div>
        <dl className={styles.specList}>
          {copy.core.specs.map((spec) => (
            <div key={spec.k} className={styles.specRow}>
              <dt>{spec.k}</dt>
              <dd>{spec.v}</dd>
            </div>
          ))}
        </dl>
      </SpotlightCard>
    </div>
  )
}
