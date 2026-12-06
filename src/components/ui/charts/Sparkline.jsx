import clsx from 'clsx'

/*
 * Sparkline — minimal inline SVG trend line. Scales to container via viewBox.
 * Usage: <Sparkline data={[1, 3, 2, 5, 4]} color="var(--color-primary)" />
 */
export default function Sparkline({
  data = [],
  width = 120,
  height = 36,
  color = 'var(--color-primary)',
  className,
}) {
  if (!data.length) return null
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const pad = 2
  const points = data
    .map((v, i) => {
      const x = pad + (i / Math.max(1, data.length - 1)) * (width - pad * 2)
      const y = pad + (1 - (v - min) / range) * (height - pad * 2)
      return `${x},${y}`
    })
    .join(' ')

  return (
    <svg
      width="100%"
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={clsx('overflow-visible', className)}
      aria-hidden="true"
    >
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
