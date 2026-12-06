'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { type Locale, withLocale } from '../i18n'
import { DEMO_URL, GITHUB_URL, marketingCopy } from './copy'
import { ArrowUpRight, GitHubIcon } from './icons'
import { ThemeToggle } from './ThemeToggle'
import styles from './marketing.module.css'

export function MarketingHeader({ locale }: { locale: Locale }) {
  const copy = marketingCopy[locale].nav
  const menu = useRef<HTMLDetailsElement>(null)
  const otherLocale: Locale = locale === 'zh' ? 'en' : 'zh'
  const localeLabel = locale === 'zh' ? 'EN' : '中文'

  const sectionLinks = [
    { label: copy.capabilities, href: '#capabilities' },
    { label: copy.architecture, href: '#architecture' },
    { label: copy.ecosystem, href: '#self-hosted' },
  ]

  return (
    <header className={styles.header}>
      <a className={styles.skip} href="#main-content">
        {copy.skip}
      </a>
      <div className={`${styles.container} ${styles.headerInner}`}>
        <Link className={styles.brand} href={withLocale(locale, '/')} aria-label="OpenSoha">
          <img src="/logo.svg" alt="" width="28" height="28" />
          <span className={styles.brandText}>
            <strong>OpenSoha</strong>
          </span>
        </Link>

        <nav className={styles.desktopNav} aria-label={locale === 'zh' ? '主导航' : 'Main navigation'}>
          {sectionLinks.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
          <Link href={withLocale(locale, '/docs')}>{copy.docs}</Link>
          <a
            className={styles.demoNavLink}
            href={DEMO_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className={styles.liveDot} aria-hidden="true" />
            <span>{copy.demo}</span>
            <ArrowUpRight width="13" height="13" />
          </a>
        </nav>

        <div className={styles.headerTools}>
          <a
            className={styles.githubLink}
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
          >
            <GitHubIcon width="16" height="16" />
            <span>GitHub</span>
          </a>
          <ThemeToggle labels={{ toLight: copy.toLight, toDark: copy.toDark }} />
          <Link
            className={styles.localeLink}
            href={withLocale(otherLocale, '/')}
            hrefLang={otherLocale === 'en' ? 'en' : 'zh-CN'}
          >
            {localeLabel}
          </Link>

          <details
            ref={menu}
            className={styles.mobileMenu}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && menu.current?.open) {
                menu.current.open = false
                menu.current.querySelector('summary')?.focus()
              }
            }}
          >
            <summary>
              {copy.menu} <span aria-hidden="true">+</span>
            </summary>
            <nav
              aria-label={locale === 'zh' ? '移动导航' : 'Mobile navigation'}
              onClick={(event) => {
                if ((event.target as HTMLElement).closest('a') && menu.current) {
                  menu.current.open = false
                }
              }}
            >
              {sectionLinks.map((item) => (
                <a key={item.href} href={item.href}>
                  {item.label}
                </a>
              ))}
              <Link href={withLocale(locale, '/docs')}>{copy.docs}</Link>
              <a href={DEMO_URL} target="_blank" rel="noopener noreferrer">
                {copy.demo} ↗
              </a>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                GitHub ↗
              </a>
              <Link
                href={withLocale(otherLocale, '/')}
                hrefLang={otherLocale === 'en' ? 'en' : 'zh-CN'}
              >
                {localeLabel}
              </Link>
            </nav>
          </details>
        </div>
      </div>
    </header>
  )
}
