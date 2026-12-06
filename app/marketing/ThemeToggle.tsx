'use client'

import { useEffect, useState } from 'react'
import { MoonIcon, SunIcon } from './icons'
import styles from './marketing.module.css'

type Theme = 'dark' | 'light'

export function ThemeToggle({ labels }: { labels: { toLight: string; toDark: string } }) {
  const [theme, setTheme] = useState<Theme>('dark')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const isLight = document.documentElement.classList.contains('light')
    setTheme(isLight ? 'light' : 'dark')
    setMounted(true)
  }, [])

  function toggle() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    const root = document.documentElement
    root.classList.remove('light', 'dark')
    root.classList.add(next)
    root.style.colorScheme = next
    try {
      localStorage.setItem('theme', next)
    } catch {
      // Ignore private-browsing storage restrictions.
    }
    setTheme(next)
  }

  const label = theme === 'dark' ? labels.toLight : labels.toDark
  return (
    <button
      type="button"
      className={styles.themeToggle}
      onClick={toggle}
      aria-label={mounted ? label : labels.toLight}
      title={mounted ? label : labels.toLight}
    >
      {mounted && theme === 'light' ? <MoonIcon /> : <SunIcon />}
    </button>
  )
}
