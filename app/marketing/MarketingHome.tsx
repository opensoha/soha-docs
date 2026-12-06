import Link from 'next/link'
import { type Locale, withLocale } from '../i18n'
import { ArchitectureTopology } from './ArchitectureTopology'
import { CopyCommandButton } from './CopyCommandButton'
import { DEMO_URL, GITHUB_URL, marketingCopy } from './copy'
import { DeveloperBento } from './DeveloperBento'
import { homeFontClassName } from './fonts'
import { HeroTerminal } from './HeroTerminal'
import { ArrowRight, ArrowUpRight, PlayIcon } from './icons'
import { MarketingHeader } from './MarketingHeader'
import { ProductPreview } from './ProductPreview'
import styles from './marketing.module.css'

// Default to dark-first on direct visits unless the user explicitly selected light in docs/home.
const themeScript = `try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t='dark'}var r=document.documentElement;r.classList.remove('light','dark');r.classList.add(t);r.style.colorScheme=t}catch(e){}`

export function MarketingHome({ locale }: { locale: Locale }) {
  const copy = marketingCopy[locale]

  return (
    <div className={`${styles.home} ${homeFontClassName}`} data-soha-home>
      <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      <div className={styles.backdrop} aria-hidden="true">
        <div className={styles.gridOverlay} />
        <div className={styles.heroGlow} />
      </div>

      <MarketingHeader locale={locale} />

      <main id="main-content" tabIndex={-1} className={styles.main}>
        {/* 1. Hero Command Center */}
        <section className={`${styles.container} ${styles.hero}`} aria-labelledby="hero-title">
          <div className={styles.heroCopy}>
            <h1 id="hero-title" className={styles.heroTitle}>
              {copy.hero.title.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </h1>
            <p className={styles.lead}>{copy.hero.lead}</p>

            <div className={styles.actions} data-soha-home-actions>
              <a
                className={styles.primary}
                href={DEMO_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <PlayIcon width="14" height="14" />
                <span>{copy.hero.demo}</span>
                <ArrowUpRight width="15" height="15" />
              </a>
              <Link
                className={styles.secondary}
                href={withLocale(locale, '/docs/tutorials/first-deploy')}
              >
                <span>{copy.hero.start}</span>
                <ArrowRight width="15" height="15" />
              </Link>
              <Link className={styles.ghost} href={withLocale(locale, '/docs')}>
                <span>{copy.hero.docs}</span>
                <ArrowRight width="15" height="15" />
              </Link>
            </div>

            <div className={styles.demoHintRow}>
              <span className={styles.demoHintLabel}>{copy.hero.demoHint}</span>
              <span aria-hidden="true">·</span>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                {copy.hero.source} ↗
              </a>
            </div>
          </div>

          <div className={styles.heroVisual}>
            <HeroTerminal locale={locale} />
          </div>
        </section>

        {/* Runtime & Protocol Strip */}
        <section className={`${styles.container} ${styles.stackBand}`} aria-label={copy.hero.stackLabel}>
          <div className={styles.stackTrack}>
            {copy.hero.stack.map((item) => (
              <span key={item} className={styles.stackPill}>
                {item}
              </span>
            ))}
          </div>
        </section>

        {/* 2. Interactive 6-Workbench Live Console Simulator */}
        <section
          className={`${styles.container} ${styles.section} ${styles.reveal}`}
          id="capabilities"
          aria-labelledby="capabilities-title"
        >
          <header className={styles.sectionHead}>
            <h2 id="capabilities-title" className={styles.sectionTitle}>
              {copy.workbench.heading}
            </h2>
            <p className={styles.sectionLead}>{copy.workbench.lead}</p>
          </header>
          <ProductPreview locale={locale} />
        </section>

        {/* 3. Animated SVG Signal-Beam Architecture Topology */}
        <section
          className={`${styles.container} ${styles.section} ${styles.reveal}`}
          id="architecture"
          aria-labelledby="architecture-title"
        >
          <header className={styles.sectionHead}>
            <h2 id="architecture-title" className={styles.sectionTitle}>
              {copy.topology.heading}
            </h2>
            <p className={styles.sectionLead}>{copy.topology.lead}</p>
          </header>
          <ArchitectureTopology locale={locale} />
        </section>

        {/* 4. Engineering Bento Grid */}
        <section
          className={`${styles.container} ${styles.section} ${styles.reveal}`}
          aria-labelledby="bento-title"
        >
          <header className={styles.sectionHead}>
            <h2 id="bento-title" className={styles.sectionTitle}>
              {copy.bento.heading}
            </h2>
            <p className={styles.sectionLead}>{copy.bento.lead}</p>
          </header>
          <DeveloperBento locale={locale} />
        </section>

        {/* 5. Three-Step Getting Started */}
        <section
          className={`${styles.container} ${styles.section} ${styles.reveal}`}
          aria-labelledby="steps-title"
        >
          <header className={styles.sectionHead}>
            <h2 id="steps-title" className={styles.sectionTitle}>
              {copy.steps.heading}
            </h2>
          </header>
          <ol className={styles.stepList}>
            {copy.steps.items.map((step, index) => (
              <li key={step.title} className={styles.stepCard}>
                <span className={styles.stepIndex} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                <Link className={styles.textLink} href={withLocale(locale, step.href)}>
                  <span>{step.link}</span>
                  <ArrowRight width="15" height="15" />
                </Link>
              </li>
            ))}
          </ol>
        </section>

        {/* 6. Open-Source Modular Ecosystem */}
        <section
          className={`${styles.container} ${styles.section} ${styles.host} ${styles.reveal}`}
          id="self-hosted"
          aria-labelledby="host-title"
        >
          <div className={styles.hostIntro}>
            <h2 id="host-title" className={styles.sectionTitle}>
              {copy.ecosystem.heading}
            </h2>
            <p className={styles.hostLead}>{copy.ecosystem.lead}</p>
            <div className={styles.hostLinks}>
              <Link className={styles.textLink} href={withLocale(locale, '/docs/self-hosted')}>
                <span>{copy.ecosystem.guideLink}</span>
                <ArrowRight width="15" height="15" />
              </Link>
              <Link className={styles.textLink} href={withLocale(locale, '/docs/api/contracts')}>
                <span>{copy.ecosystem.contractsLink}</span>
                <ArrowRight width="15" height="15" />
              </Link>
              <a
                className={styles.textLink}
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>GitHub</span>
                <ArrowUpRight width="15" height="15" />
              </a>
            </div>
          </div>

          <ul className={styles.componentList} aria-label={copy.ecosystem.label}>
            {copy.ecosystem.items.map((item) => (
              <li key={item.name}>
                {item.external ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer">
                    <div className={styles.componentMeta}>
                      <strong>{item.name}</strong>
                    </div>
                    <span>{item.body}</span>
                    <ArrowUpRight className={styles.componentArrow} width="16" height="16" />
                  </a>
                ) : (
                  <Link href={withLocale(locale, item.href)}>
                    <div className={styles.componentMeta}>
                      <strong>{item.name}</strong>
                    </div>
                    <span>{item.body}</span>
                    <ArrowRight className={styles.componentArrow} width="16" height="16" />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* 7. Closing Live Demo CTA Banner */}
        <section
          className={`${styles.container} ${styles.demoBannerWrap} ${styles.reveal}`}
          aria-labelledby="demo-banner-title"
        >
          <div className={styles.demoBanner}>
            <div className={styles.demoBannerGlow} aria-hidden="true" />
            <div className={styles.demoBannerCopy}>
              <h2 id="demo-banner-title" className={styles.sectionTitle}>
                {copy.demoBanner.title}
              </h2>
              <p className={styles.sectionLead}>{copy.demoBanner.body}</p>
            </div>
            <div className={styles.demoBannerRight}>
              <div className={styles.credentialBox}>
                <span>{copy.demoBanner.credentialsLabel}</span>
                <code>{copy.demoBanner.credentials}</code>
                <CopyCommandButton command="opensoha" labels={copy.quickStart} compact />
              </div>
              <div className={styles.demoBannerActions}>
                <a
                  className={styles.primary}
                  href={DEMO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <PlayIcon width="14" height="14" />
                  <span>{copy.demoBanner.primary}</span>
                  <ArrowUpRight width="15" height="15" />
                </a>
                <Link
                  className={styles.secondary}
                  href={withLocale(locale, '/docs/tutorials/first-deploy')}
                >
                  <span>{copy.demoBanner.secondary}</span>
                  <ArrowRight width="15" height="15" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={`${styles.container} ${styles.footer}`}>
        <div className={styles.footerGrid}>
          <div className={styles.footerBrandCol}>
            <Link className={styles.brand} href={withLocale(locale, '/')}>
              <img src="/logo.svg" alt="" width="24" height="24" />
              <span className={styles.brandText}>
                <strong>OpenSoha</strong>
              </span>
            </Link>
            <p className={styles.footerTagline}>{copy.footer.tagline}</p>
            <a
              className={styles.footerLicense}
              href={`${GITHUB_URL}/blob/main/LICENSE`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {copy.footer.license} ↗
            </a>
          </div>

          {copy.footer.columns.map((col) => (
            <div key={col.title} className={styles.footerCol}>
              <h3>{col.title}</h3>
              <ul>
                {col.links.map((item) => (
                  <li key={item.label}>
                    {item.external ? (
                      <a href={item.href} target="_blank" rel="noopener noreferrer">
                        {item.label}
                      </a>
                    ) : (
                      <Link href={withLocale(locale, item.href)}>{item.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className={styles.footerBottom}>
          <span>© {new Date().getFullYear()} OpenSoha Contributors</span>
          <span>Apache-2.0 · opensoha.com · docs.opensoha.com · demo.opensoha.com</span>
        </div>
      </footer>
    </div>
  )
}
