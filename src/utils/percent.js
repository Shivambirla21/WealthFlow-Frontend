export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

export function safeDivide(numerator, denominator) {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) {
    return 0
  }
  return numerator / denominator
}

// value is a fraction (0.125 -> "12.5%"); pass { decimals } to control precision
export function formatPercent(value, { decimals = 1, signed = false } = {}) {
  if (!Number.isFinite(value)) return '—'
  const pct = value * 100
  const sign = signed && pct > 0 ? '+' : pct < 0 ? '−' : ''
  const text = Math.abs(pct).toFixed(decimals)
  return `${sign}${text}%`
}
