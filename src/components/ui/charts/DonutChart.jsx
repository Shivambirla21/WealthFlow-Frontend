import clsx from 'clsx'

/*
 * DonutChart — SVG donut with centre label and legend-friendly segments.
 * Usage:
 *   <DonutChart
 *     data={[{ label: 'Equity', value: 440000, color: 'var(--color-primary)' }]}
 *     centerLabel="₹12.8L" />
 */
export default function DonutChart({
  data = [],
  size = 160,
  thickness = 22,
  centerLabel,
  centerSubLabel,
  className,
}) {
  const total = data.reduce((sum, d) => sum + (d.value || 0), 0)
  if (!total) return null

  const radius = (size - thickness) / 2
  const circumference = 2 * Math.PI * radius
  const cx = size / 2
  const cy = size / 2
  const positive = data.filter((d) => d.value > 0)
  const fractions = positive.map((d) => d.value / total)
  const starts = fractions.map((_, i) => fractions.slice(0, i).reduce((sum, f) => sum + f, 0))
  const segments = positive.map((d, i) => ({
    ...d,
    fraction: fractions[i],
    dash: fractions[i] * circumference,
    offset: circumference - starts[i] * circumference,
  }))

  const summary = data.map((d) => `${d.label} ${Math.round((d.value / total) * 100)}%`).join(', ')

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={summary}
      className={clsx('shrink-0', className)}
    >
      <g transform={`rotate(-90 ${cx} ${cy})`}>
        {segments.map((s, i) => (
          <circle
            key={s.label ?? i}
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke={s.color ?? 'var(--color-primary)'}
            strokeWidth={thickness}
            strokeDasharray={`${s.dash} ${circumference - s.dash}`}
            strokeDashoffset={-s.offset}
          />
        ))}
      </g>
      {(centerLabel || centerSubLabel) && (
        <g textAnchor="middle">
          {centerLabel && (
            <text
              x={cx}
              y={cy - (centerSubLabel ? 4 : 0)}
              fontSize="15"
              fontWeight="700"
              fill="var(--color-text)"
            >
              {centerLabel}
            </text>
          )}
          {centerSubLabel && (
            <text x={cx} y={cy + 14} fontSize="9" fill="var(--color-text-muted)">
              {centerSubLabel}
            </text>
          )}
        </g>
      )}
    </svg>
  )
}
