import { useEffect, useState } from 'react'

const TOKEN_NAMES = [
  '--color-chart-1',
  '--color-chart-2',
  '--color-chart-3',
  '--color-chart-4',
  '--color-chart-5',
  '--color-chart-6',
  '--color-primary',
  '--color-success',
  '--color-warning',
  '--color-danger',
  '--color-text',
  '--color-text-muted',
  '--color-border',
]

const readTokens = () => {
  const styles = getComputedStyle(document.documentElement)
  const colors = {}
  for (const name of TOKEN_NAMES) {
    colors[name] = styles.getPropertyValue(name).trim()
  }
  return colors
}

/*
 * useChartColors — reads chart palette CSS variables so charts follow the
 * active theme. Re-reads when `data-theme` changes on <html>.
 * Usage: const colors = useChartColors(); colors['--color-chart-1']
 */
export default function useChartColors() {
  const [colors, setColors] = useState(readTokens)

  useEffect(() => {
    const observer = new MutationObserver(() => setColors(readTokens()))
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    })
    return () => observer.disconnect()
  }, [])

  return colors
}
