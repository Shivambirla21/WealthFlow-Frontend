import clsx from 'clsx'
import useChartColors from '../../../hooks/useChartColors.js'

/*
 * Gauge — semicircular SVG gauge with role="img" and a text summary.
 * Usage: <Gauge value={72} max={100} label="Budget used" />
 */
export default function Gauge({ value = 0, max = 100, label, size = 120, className }) {
  const colors = useChartColors()
  const pct = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0
  const radius = 44
  const cx = 60
  const cy = 58
  const startAngle = Math.PI
  const angle = startAngle + (0 - startAngle) * pct

  const polar = (r, a) => ({ x: cx + r * Math.cos(a), y: cy - r * Math.sin(a) })
  const arc = (r, from, to) => {
    const s = polar(r, from)
    const e = polar(r, to)
    const large = to - from > Math.PI ? 1 : 0
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`
  }

  const fill =
    pct >= 0.9
      ? 'var(--color-danger)'
      : pct >= 0.7
        ? 'var(--color-warning)'
        : (colors['--color-chart-1'] ?? 'var(--color-primary)')

  return (
    <div className={clsx('inline-flex flex-col items-center', className)}>
      <svg
        width={size}
        height={size * 0.62}
        viewBox="0 0 120 74"
        role="img"
        aria-label={label ? `${label}: ${Math.round(pct * 100)}%` : `${Math.round(pct * 100)}%`}
      >
        <path
          d={arc(radius, startAngle, 0)}
          fill="none"
          stroke="var(--color-surface-hover)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        {pct > 0 && (
          <path
            d={arc(radius, startAngle, angle)}
            fill="none"
            stroke={fill}
            strokeWidth="10"
            strokeLinecap="round"
          />
        )}
        <text
          x={cx}
          y={cy - 8}
          textAnchor="middle"
          fontSize="16"
          fontWeight="700"
          fill="var(--color-text)"
        >
          {Math.round(pct * 100)}%
        </text>
        {label && (
          <text x={cx} y={cy + 6} textAnchor="middle" fontSize="9" fill="var(--color-text-muted)">
            {label}
          </text>
        )}
      </svg>
    </div>
  )
}
