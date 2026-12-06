import clsx from 'clsx'

/*
 * Chip — selectable/filter pill. Set `selected` for active state.
 * Usage: <Chip selected={filter === 'Food'} onClick={() => setFilter('Food')}>Food</Chip>
 */
export default function Chip({ selected = false, className, children, ...rest }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={clsx(
        'rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
        selected
          ? 'border-primary bg-primary-soft text-primary-text'
          : 'border-line bg-surface text-content-muted hover:bg-surface-hover hover:text-content',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}
