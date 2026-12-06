import clsx from 'clsx'
import useElementWidth from '../../../hooks/useElementWidth.js'
import useChartColors from '../../../hooks/useChartColors.js'

/*
 * CandleChart — SVG candlestick chart (OHLC) for the Wealth Chart page.
 * Responsive: measures its container and re-renders on resize.
 * Usage:
 *   <CandleChart candles={[{ date, open, high, low, close }]} />
 */
export default function CandleChart({ candles = [], height = 320, className }) {
  const [containerRef, width] = useElementWidth()
  const colors = useChartColors()

  if (!candles.length || width === 0) {
    return <div ref={containerRef} className={clsx('w-full', className)} style={{ height }} />
  }

  const values = candles.flatMap((c) => [c.high, c.low])
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1

  const padX = 8
  const padTop = 12
  const padBottom = 24
  const plotHeight = height - padTop - padBottom
  const slot = (width - padX * 2) / candles.length
  const bodyWidth = Math.max(2, Math.min(14, slot * 0.6))

  const y = (v) => padTop + (1 - (v - min) / range) * plotHeight
  const x = (i) => padX + slot * i + slot / 2

  // Sparse x labels: first, last, and ~4 evenly spaced.
  const labelEvery = Math.max(1, Math.ceil(candles.length / 5))
  const labelIndexes = new Set(
    Array.from({ length: Math.ceil(candles.length / labelEvery) }, (_, i) => i * labelEvery),
  )
  labelIndexes.add(candles.length - 1)

  const gridValues = [0, 0.25, 0.5, 0.75, 1].map((f) => min + range * f)

  return (
    <div ref={containerRef} className={clsx('w-full overflow-hidden', className)}>
      <svg width={width} height={height} role="img" aria-label="Candlestick chart">
        {gridValues.map((v) => (
          <g key={v}>
            <line
              x1={padX}
              x2={width - padX}
              y1={y(v)}
              y2={y(v)}
              stroke="var(--color-border)"
              strokeWidth="0.5"
              opacity="0.5"
            />
            <text
              x={padX}
              y={y(v) - 2}
              fontSize="9"
              fill="var(--color-text-muted)"
              textAnchor="start"
            >
              {Math.round(v).toLocaleString()}
            </text>
          </g>
        ))}

        {candles.map((c, i) => {
          const up = c.close >= c.open
          const color = up ? colors['--color-success'] : colors['--color-danger']
          const cx = x(i)
          const bodyTop = y(Math.max(c.open, c.close))
          const bodyBottom = y(Math.min(c.open, c.close))
          return (
            <g key={c.date ?? i}>
              <line x1={cx} x2={cx} y1={y(c.high)} y2={y(c.low)} stroke={color} strokeWidth="1" />
              <rect
                x={cx - bodyWidth / 2}
                y={bodyTop}
                width={bodyWidth}
                height={Math.max(1, bodyBottom - bodyTop)}
                fill={color}
              />
              {labelIndexes.has(i) && (
                <text
                  x={cx}
                  y={height - 6}
                  fontSize="9"
                  fill="var(--color-text-muted)"
                  textAnchor="middle"
                >
                  {c.label ?? String(i + 1)}
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
