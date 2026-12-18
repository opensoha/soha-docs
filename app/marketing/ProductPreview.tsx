'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { type Locale, withLocale } from '../i18n'
import { DEMO_URL, marketingCopy, type WorkbenchIconId } from './copy'
import {
  ActivityIcon,
  ArrowRight,
  ArrowUpRight,
  BlocksIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  CpuIcon,
  LayersIcon,
  MaximizeIcon,
  ServerIcon,
  ShieldIcon,
} from './icons'
import styles from './marketing.module.css'

function WorkbenchIcon({ icon }: { icon: WorkbenchIconId }) {
  switch (icon) {
    case 'shield':
      return <ShieldIcon width="15" height="15" />
    case 'server':
      return <ServerIcon width="15" height="15" />
    case 'layers':
      return <LayersIcon width="15" height="15" />
    case 'activity':
      return <ActivityIcon width="15" height="15" />
    case 'cpu':
      return <CpuIcon width="15" height="15" />
    case 'blocks':
      return <BlocksIcon width="15" height="15" />
  }
}

export function ProductPreview({ locale }: { locale: Locale }) {
  const copy = marketingCopy[locale].workbench
  const [selected, setSelected] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const count = copy.items.length
  const activeItem = copy.items[selected]

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!lightboxOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setLightboxOpen(false)
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        setSelected((current) => (current + 1) % count)
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        setSelected((current) => (current + count - 1) % count)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [lightboxOpen, count])

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next =
      event.key === 'ArrowRight'
        ? (index + 1) % count
        : event.key === 'ArrowLeft'
          ? (index + count - 1) % count
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? count - 1
              : null
    if (next === null) return
    event.preventDefault()
    setSelected(next)
    tabs.current[next]?.focus({ preventScroll: true })
  }

  return (
    <>
      <figure className={styles.workbench}>
        <div className={styles.workbenchTabs} role="tablist" aria-label={copy.tabListLabel}>
          {copy.items.map((item, index) => (
            <button
              type="button"
              role="tab"
              key={item.id}
              id={`preview-tab-${index}`}
              aria-controls={`preview-panel-${index}`}
              aria-selected={selected === index}
              tabIndex={selected === index ? 0 : -1}
              ref={(element) => {
                tabs.current[index] = element
              }}
              className={styles.workbenchTab}
              onClick={() => setSelected(index)}
              onKeyDown={(event) => navigate(event, index)}
            >
              <WorkbenchIcon icon={item.icon} />
              <span>{item.tab}</span>
            </button>
          ))}
        </div>

        {copy.items.map((item, index) => (
          <div
            key={item.id}
            role="tabpanel"
            id={`preview-panel-${index}`}
            aria-labelledby={`preview-tab-${index}`}
            hidden={selected !== index}
            tabIndex={0}
            className={styles.workbenchPanel}
          >
            <div className={styles.workbenchCopy}>
              <h3>{item.title}</h3>
              <p className={styles.workbenchBody}>{item.body}</p>
              <ul className={styles.scenePoints}>
                {item.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <div className={styles.workbenchLinks}>
                <Link className={styles.textLink} href={withLocale(locale, item.href)}>
                  <span>{item.linkLabel}</span>
                  <ArrowRight width="15" height="15" />
                </Link>
                {item.id === 'access' && (
                  <Link className={styles.textLink} href={withLocale(locale, '/docs/product/soha-connect')}>
                    <span>{copy.connectLink}</span>
                    <ArrowRight width="15" height="15" />
                  </Link>
                )}
                <a
                  className={styles.demoInlineLink}
                  href={DEMO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{copy.demoLink}</span>
                  <ArrowUpRight width="14" height="14" />
                </a>
              </div>
            </div>

            <div className={styles.consoleMock} data-ui="soha-workbench">
              <div className={styles.consoleTop}>
                <div className={styles.consoleTopLeft}>
                  <span className={styles.terminalDots} aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className={styles.consoleUrl}>demo.opensoha.com{item.path}</span>
                </div>
                <button
                  type="button"
                  className={styles.expandBtn}
                  onClick={() => setLightboxOpen(true)}
                  aria-label={`${copy.expandLabel}: ${item.tab}`}
                >
                  <MaximizeIcon width="13" height="13" />
                  <span>{copy.expandLabel}</span>
                </button>
              </div>

              <button
                type="button"
                className={styles.screenshotTrigger}
                onClick={() => setLightboxOpen(true)}
                aria-label={`${copy.expandLabel}: ${item.tab}`}
              >
                <img
                  src={item.image}
                  alt={item.imageAlt}
                  width={1360}
                  height={850}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  className={styles.screenshotImg}
                />
              </button>
            </div>
          </div>
        ))}
      </figure>

      {mounted && lightboxOpen
        ? createPortal(
            <div
              className={styles.lightboxOverlay}
              role="dialog"
              aria-modal="true"
              aria-label={activeItem.title}
              onClick={() => setLightboxOpen(false)}
            >
              <div
                className={styles.lightboxPanel}
                onClick={(event) => event.stopPropagation()}
              >
                <div className={styles.lightboxHeader}>
                  <div className={styles.consoleTopLeft}>
                    <span className={styles.terminalDots} aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className={styles.lightboxTabName}>{activeItem.tab}</span>
                    <span className={styles.consoleUrl}>demo.opensoha.com{activeItem.path}</span>
                  </div>
                  <div className={styles.lightboxActions}>
                    <a
                      className={styles.lightboxDemoLink}
                      href={DEMO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>{copy.demoLink}</span>
                      <ArrowUpRight width="14" height="14" />
                    </a>
                    <button
                      type="button"
                      className={styles.lightboxClose}
                      onClick={() => setLightboxOpen(false)}
                      aria-label={copy.closeLabel}
                    >
                      <CloseIcon width="16" height="16" />
                    </button>
                  </div>
                </div>

                <div className={styles.lightboxStage}>
                  <button
                    type="button"
                    className={`${styles.lightboxNav} ${styles.lightboxPrev}`}
                    onClick={() => setSelected((current) => (current + count - 1) % count)}
                    aria-label={copy.prevLabel}
                  >
                    <ChevronLeftIcon width="18" height="18" />
                  </button>

                  <img
                    src={activeItem.image}
                    alt={activeItem.imageAlt}
                    width={1360}
                    height={850}
                    className={styles.lightboxImg}
                  />

                  <button
                    type="button"
                    className={`${styles.lightboxNav} ${styles.lightboxNext}`}
                    onClick={() => setSelected((current) => (current + 1) % count)}
                    aria-label={copy.nextLabel}
                  >
                    <ChevronRightIcon width="18" height="18" />
                  </button>
                </div>

                <div className={styles.lightboxFooter}>
                  <div className={styles.lightboxSwitcher} role="tablist" aria-label={copy.tabListLabel}>
                    {copy.items.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={selected === idx}
                        className={styles.lightboxSwitchBtn}
                        onClick={() => setSelected(idx)}
                      >
                        <WorkbenchIcon icon={item.icon} />
                        <span>{item.tab}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
