import { Layout, LocaleSwitch, Navbar } from 'nextra-theme-docs'
import type { PageMapItem } from 'nextra'
import type { ReactNode } from 'react'
import { DocsSearchDialog, DocsSearchTrigger } from './docs-search'
import { type Locale, localeName, locales, withLocale } from './i18n'
import { ArrowUpRight } from './marketing/icons'

// Keep direct /docs visits aligned with the dark-first homepage unless light was explicitly chosen.
const docsThemeScript = `try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t='dark'}var r=document.documentElement;r.classList.remove('light','dark');r.classList.add(t);r.style.colorScheme=t}catch(e){}`

function createNavbar(locale: Locale) {
  return (
    <Navbar
      key="site-navbar"
      align="left"
      logoLink={withLocale(locale, '/')}
      logo={
        <span className="site-logo">
          <img alt="" aria-hidden="true" src="/logo.svg" />
          <span>OpenSoha</span>
        </span>
      }
      projectLink="https://github.com/opensoha/soha"
    >
      <a className="site-nav-link site-nav-website" href="https://opensoha.com/">
        {locale === 'zh' ? '官网' : 'Website'}
      </a>
      <a
        className="site-nav-link site-nav-demo"
        href="https://demo.opensoha.com/"
        rel="noopener noreferrer"
        target="_blank"
      >
        <span className="site-live-dot" aria-hidden="true" />
        <span>{locale === 'zh' ? '演示环境' : 'Live Demo'}</span>
        <ArrowUpRight width="13" height="13" />
      </a>
      <LocaleSwitch lite className="site-locale-switch" />
    </Navbar>
  )
}

const footer = (
  <footer className="site-footer" key="site-footer">
    Apache-2.0 © {new Date().getFullYear()} OpenSoha contributors.
  </footer>
)

export function SiteThemeLayout({
  children,
  locale,
  pageMap,
}: {
  children: ReactNode
  locale: Locale
  pageMap: PageMapItem[]
}) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: docsThemeScript }} />
      <Layout
        banner={null}
        navbar={createNavbar(locale)}
        search={<DocsSearchTrigger locale={locale} />}
        pageMap={pageMap}
        nextThemes={{ defaultTheme: 'dark' }}
        docsRepositoryBase="https://github.com/opensoha/soha-docs/tree/main"
        editLink={locale === 'zh' ? '编辑此页' : 'Edit this page'}
        feedback={{
          content: locale === 'zh' ? '反馈文档问题' : 'Report a docs issue',
        }}
        footer={footer}
        i18n={locales.map((item) => ({
          locale: item,
          name: localeName(item),
        }))}
        toc={{
          title: locale === 'zh' ? '本页内容' : 'On This Page',
          backToTop: locale === 'zh' ? '回到顶部' : 'Back to top',
        }}
        themeSwitch={{
          dark: locale === 'zh' ? '深色' : 'Dark',
          light: locale === 'zh' ? '浅色' : 'Light',
          system: locale === 'zh' ? '跟随系统' : 'System',
        }}
      >
        {children}
      </Layout>
      <DocsSearchDialog locale={locale} />
    </>
  )
}
