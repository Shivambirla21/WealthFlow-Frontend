import clsx from 'clsx'

/*
 * ChartTooltip — styled tooltip content. Works with recharts custom tooltip
 * signature ({ active, payload, label }) or directly via `title`/`rows`.
 * Usage (recharts): <Tooltip content={<ChartTooltip valueFormatter={formatMoney} />} />
 * Usage (direct):  <ChartTooltip title="Jan" rows={[{ label: 'Net', value: 84620, color: 'var(--color-primary)' }]} />
 */
export default function ChartTooltip({ active, payload, label, title, rows, valueFormatter }) {
  const format = valueFormatter ?? ((v) => (typeof v === 'number' ? v.toLocaleString() : v))

  const resolvedRows =
    rows ??
    (Array.isArray(payload)
      ? payload.map((entry) => ({
          label: entry.name ?? entry.dataKey,
          value: entry.value,
          color: entry.color ?? entry.fill,
        }))
      : [])

  const resolvedTitle = title ?? label
  const visible = active !== false

  if (!visible || (resolvedRows.length === 0 && !resolvedTitle)) return null

  return (
    <div
      className={clsx(
        'rounded-control border border-line bg-surface px-3 py-2 text-xs shadow-primary',
      )}
    >
      {resolvedTitle != null && resolvedTitle !== '' && (
        <p className="mb-1 font-semibold text-content">{resolvedTitle}</p>
      )}
      {resolvedRows.map((row, index) => (
        <p key={index} className="flex items-center gap-1.5 text-content-muted">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ background: row.color ?? 'var(--color-primary)' }}
            aria-hidden="true"
          />
          {row.label}: <span className="font-medium text-content">{format(row.value)}</span>
        </p>
      ))}
    </div>
  )
}
