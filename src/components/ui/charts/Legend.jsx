import clsx from 'clsx'

/*
 * Legend — chart legend items with colour swatches.
 * Usage: <Legend items={[{ label: 'Net worth', color: 'var(--color-primary)' }]} />
 */
export default function Legend({ items = [], className }) {
  if (!items.length) return null
  return (
    <ul className={clsx('flex flex-wrap items-center gap-x-4 gap-y-1', className)}>
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5 text-xs text-content-muted">
          <span
            className={clsx('inline-block h-2.5 w-2.5 rounded-full', item.dashed && 'opacity-60')}
            style={{
              background: item.dashed ? 'transparent' : (item.color ?? 'var(--color-primary)'),
              border: item.dashed
                ? `2px dashed ${item.color ?? 'var(--color-primary)'}`
                : undefined,
            }}
            aria-hidden="true"
          />
          {item.label}
        </li>
      ))}
    </ul>
  )
}
