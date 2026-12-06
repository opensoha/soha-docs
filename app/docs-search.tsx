'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { type Locale, withLocale } from './i18n'

const OPEN_EVENT = 'soha-docs-search:open'
const INPUT_TAGS = new Set(['INPUT', 'SELECT', 'BUTTON', 'TEXTAREA'])

type PagefindSubResult = {
  title: string
  url: string
  excerpt: string
}

type PagefindData = {
  url: string
  meta?: { title?: string }
  sub_results?: PagefindSubResult[]
}

type PagefindInstance = {
  options: (opts: { baseUrl: string }) => Promise<void>
  search: (query: string) => Promise<{ results: Array<{ data: () => Promise<PagefindData> }> }>
}

type FlatItem = {
  id: string
  pageTitle: string
  title: string
  url: string
  excerpt?: string
}

declare global {
  interface Window {
    __sohaPagefind?: PagefindInstance
  }
}

function getBasePrefix() {
  const raw = process.env.DOCS_BASE_URL ?? '/'
  if (!raw || raw === '/') return ''
  return (raw.startsWith('/') ? raw : `/${raw}`).replace(/\/+$/, '')
}

async function loadPagefind(): Promise<PagefindInstance> {
  if (window.__sohaPagefind) {
    return window.__sohaPagefind
  }
  const basePrefix = getBasePrefix()
  const moduleUrl = `${basePrefix}/_pagefind/pagefind.js`
  const pf = (await import(/* webpackIgnore: true */ moduleUrl)) as PagefindInstance
  await pf.options({ baseUrl: basePrefix ? `${basePrefix}/` : '/' })
  window.__sohaPagefind = pf
  return pf
}

function normalizeUrl(raw: string) {
  return raw.replace(/\.html$/, '').replace(/\.html#/, '#')
}

const searchCopy = {
  zh: {
    trigger: '搜索文档…',
    placeholder: '搜索文档、API、命令或配置…',
    emptyPrompt: '常用入口',
    noResults: '未找到匹配的文档内容',
    loading: '正在检索…',
    error: '搜索索引未就绪，请先执行 npm run build 生成 Pagefind 索引。',
    clear: '清空',
    close: '关闭搜索',
    hintNavigate: '选择',
    hintOpen: '打开',
    hintClose: '关闭',
    quickLinks: [
      { title: '第一次部署', subtitle: '使用 Docker Compose 60 秒启动自托管 Soha 控制平面', path: '/docs/tutorials/first-deploy' },
      { title: '什么是 Soha', subtitle: '产品边界、命名约定与开源发行版能力说明', path: '/docs/product/what-is-soha' },
      { title: 'API 与 Contracts', subtitle: 'OpenAPI 0.2.5、JSON Schema 与生成式 SDK', path: '/docs/api/contracts' },
      { title: 'Soha CLI 与 MCP', subtitle: '命令行工具、Profile 管理与 MCP stdio 接入', path: '/docs/operations/soha-cli' },
      { title: '网络访问工作台', subtitle: 'Wi-Fi 准入、WireGuard VPN、ZTNA 与 mihomo 共存', path: '/docs/operations/network-access' },
      { title: '插件市场', subtitle: '官方仓库索引、摘要校验与多形态扩展槽开发', path: '/docs/marketplace' },
    ],
  },
  en: {
    trigger: 'Search docs…',
    placeholder: 'Search docs, APIs, CLI commands, or config…',
    emptyPrompt: 'Quick jump',
    noResults: 'No matching documentation found.',
    loading: 'Searching…',
    error: 'Search index is unavailable. Run npm run build to generate the Pagefind index.',
    clear: 'Clear',
    close: 'Close search',
    hintNavigate: 'Navigate',
    hintOpen: 'Open',
    hintClose: 'Close',
    quickLinks: [
      { title: 'First Deploy', subtitle: 'Start a self-hosted Soha control plane locally with Docker Compose', path: '/docs/tutorials/first-deploy' },
      { title: 'What is Soha', subtitle: 'Product boundaries, naming conventions, and open-source scope', path: '/docs/product/what-is-soha' },
      { title: 'API & Contracts', subtitle: 'OpenAPI 0.2.5, JSON Schemas, and generated Go/TS SDKs', path: '/docs/api/contracts' },
      { title: 'Soha CLI & MCP', subtitle: 'CLI commands, profiles, and MCP stdio integration', path: '/docs/operations/soha-cli' },
      { title: 'Network Access', subtitle: 'Wi-Fi/wired admission, WireGuard VPN, ZTNA, and mihomo', path: '/docs/operations/network-access' },
      { title: 'Plugin Marketplace', subtitle: 'Repository index, digest verification, and extension slots', path: '/docs/marketplace' },
    ],
  },
} as const

function SearchGlassIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="7.2" cy="7.2" r="4.7" />
      <path d="M10.8 10.8 14 14" />
    </svg>
  )
}

export function DocsSearchTrigger({ locale }: { locale: Locale }) {
  const copy = searchCopy[locale]
  const [isMac, setIsMac] = useState(true)

  useEffect(() => {
    setIsMac(navigator.userAgent.includes('Mac'))
  }, [])

  return (
    <button
      type="button"
      className="docs-search-trigger"
      onClick={() => window.dispatchEvent(new CustomEvent(OPEN_EVENT))}
      aria-label={copy.trigger}
      aria-haspopup="dialog"
    >
      <SearchGlassIcon />
      <span className="docs-search-trigger-text">{copy.trigger}</span>
      <kbd className="docs-search-kbd">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
    </button>
  )
}

export function DocsSearchDialog({ locale }: { locale: Locale }) {
  const copy = searchCopy[locale]
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [results, setResults] = useState<FlatItem[]>([])
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const seqRef = useRef(0)

  const quickItems = useMemo<FlatItem[]>(
    () =>
      copy.quickLinks.map((item) => ({
        id: item.path,
        pageTitle: copy.emptyPrompt,
        title: item.title,
        url: withLocale(locale, item.path),
        excerpt: item.subtitle,
      })),
    [copy.emptyPrompt, copy.quickLinks, locale],
  )

  const displayedItems = query.trim() ? results : quickItems

  const close = useCallback(() => {
    setOpen(false)
  }, [])

  const openModal = useCallback(() => {
    setOpen(true)
  }, [])

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    function onOpenEvent() {
      openModal()
    }

    function onGlobalKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && open) {
        event.preventDefault()
        close()
        return
      }
      const isCmdK = event.key.toLowerCase() === 'k' && !event.shiftKey && (event.metaKey || event.ctrlKey)
      if (isCmdK) {
        event.preventDefault()
        setOpen((prev) => !prev)
        return
      }
      if (event.key === '/' && !open) {
        const el = document.activeElement
        if (!el || INPUT_TAGS.has(el.tagName) || (el as HTMLElement).isContentEditable) {
          return
        }
        event.preventDefault()
        openModal()
      }
    }

    window.addEventListener(OPEN_EVENT, onOpenEvent)
    window.addEventListener('keydown', onGlobalKeyDown)
    return () => {
      window.removeEventListener(OPEN_EVENT, onOpenEvent)
      window.removeEventListener('keydown', onGlobalKeyDown)
    }
  }, [close, open, openModal])

  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const frame = requestAnimationFrame(() => inputRef.current?.focus())
    return () => {
      cancelAnimationFrame(frame)
      document.body.style.overflow = prevOverflow
    }
  }, [open])

  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed) {
      setResults([])
      setError('')
      setLoading(false)
      setActiveIndex(0)
      return
    }

    const currentSeq = ++seqRef.current
    setLoading(true)
    setError('')

    const timer = setTimeout(async () => {
      try {
        const pf = await loadPagefind()
        const response = await pf.search(trimmed)
        if (currentSeq !== seqRef.current) return

        const rawDocs = await Promise.all(response.results.slice(0, 12).map((item) => item.data()))
        if (currentSeq !== seqRef.current) return

        const flattened: FlatItem[] = []
        for (const doc of rawDocs) {
          const pageTitle = doc.meta?.title || normalizeUrl(doc.url)
          const subs = doc.sub_results?.length
            ? doc.sub_results.slice(0, 3)
            : [{ title: pageTitle, url: doc.url, excerpt: '' }]
          for (const sub of subs) {
            const url = normalizeUrl(sub.url)
            flattened.push({
              id: `${url}-${flattened.length}`,
              pageTitle,
              title: sub.title || pageTitle,
              url,
              excerpt: sub.excerpt,
            })
          }
        }
        setResults(flattened)
        setActiveIndex(0)
        setLoading(false)
      } catch {
        if (currentSeq !== seqRef.current) return
        setResults([])
        setError(copy.error)
        setLoading(false)
      }
    }, 150)

    return () => clearTimeout(timer)
  }, [copy.error, query])

  const selectItem = useCallback(
    (item: FlatItem) => {
      close()
      setQuery('')
      const [targetPath, hash] = item.url.split('#')
      if (hash && window.location.pathname === targetPath) {
        window.location.hash = `#${hash}`
      } else {
        router.push(item.url)
      }
    },
    [close, router],
  )

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (displayedItems.length === 0) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((idx) => (idx + 1) % displayedItems.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((idx) => (idx + displayedItems.length - 1) % displayedItems.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const chosen = displayedItems[activeIndex]
      if (chosen) selectItem(chosen)
    }
  }

  useEffect(() => {
    const activeEl = listRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
    activeEl?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex])

  if (!mounted || !open) return null

  return createPortal(
    <div
      className="docs-search-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div
        className="docs-search-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={copy.trigger}
      >
        <div className="docs-search-header">
          <span className="docs-search-icon">
            <SearchGlassIcon />
          </span>
          <input
            ref={inputRef}
            type="search"
            className="docs-search-input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder={copy.placeholder}
            spellCheck={false}
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              className="docs-search-clear"
              onClick={() => {
                setQuery('')
                inputRef.current?.focus()
              }}
            >
              {copy.clear}
            </button>
          )}
          <button
            type="button"
            className="docs-search-esc"
            onClick={close}
            aria-label={copy.close}
          >
            ESC
          </button>
        </div>

        <div className="docs-search-body" ref={listRef}>
          {error ? (
            <div className="docs-search-state docs-search-error">{error}</div>
          ) : loading ? (
            <div className="docs-search-state">{copy.loading}</div>
          ) : displayedItems.length === 0 ? (
            <div className="docs-search-state">{copy.noResults}</div>
          ) : (
            <>
              {!query.trim() && <div className="docs-search-group-title">{copy.emptyPrompt}</div>}
              <ul className="docs-search-list" role="listbox">
                {displayedItems.map((item, idx) => (
                  <li key={item.id} role="option" aria-selected={idx === activeIndex}>
                    <button
                      type="button"
                      data-index={idx}
                      className={`docs-search-item ${idx === activeIndex ? 'is-active' : ''}`}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => selectItem(item)}
                    >
                      <div className="docs-search-item-head">
                        <span className="docs-search-item-title">{item.title}</span>
                        {query.trim() && item.pageTitle !== item.title && (
                          <span className="docs-search-item-page">{item.pageTitle}</span>
                        )}
                      </div>
                      {item.excerpt &&
                        (query.trim() ? (
                          <div
                            className="docs-search-item-excerpt"
                            dangerouslySetInnerHTML={{ __html: item.excerpt }}
                          />
                        ) : (
                          <div className="docs-search-item-excerpt">{item.excerpt}</div>
                        ))}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div className="docs-search-footer">
          <div className="docs-search-hints">
            <span>
              <kbd>↑</kbd>
              <kbd>↓</kbd> {copy.hintNavigate}
            </span>
            <span>
              <kbd>↵</kbd> {copy.hintOpen}
            </span>
            <span>
              <kbd>ESC</kbd> {copy.hintClose}
            </span>
          </div>
          <span className="docs-search-engine">Pagefind</span>
        </div>
      </div>
    </div>,
    document.body,
  )
}
