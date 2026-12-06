import { useEffect, useMemo, useState } from 'react'
import { readStoredTheme, resolveTheme, THEME_KEY, ThemeContext } from './theme-context.js'

export default function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(readStoredTheme)
  const [systemTheme, setSystemTheme] = useState(() => resolveTheme('system'))

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: light)')
    const handleChange = () => setSystemTheme(media.matches ? 'light' : 'dark')
    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [])

  const resolvedTheme = theme === 'system' ? systemTheme : theme

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedTheme)
  }, [resolvedTheme])

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      setTheme: (next) => {
        setThemeState(next)
        try {
          localStorage.setItem(THEME_KEY, next)
        } catch {
          // storage unavailable (private mode); theme still applies for this session
        }
      },
      toggleTheme: () => {
        setThemeState((current) => {
          const next = resolveTheme(current) === 'dark' ? 'light' : 'dark'
          try {
            localStorage.setItem(THEME_KEY, next)
          } catch {
            // storage unavailable (private mode); theme still applies for this session
          }
          return next
        })
      },
    }),
    [theme, resolvedTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
