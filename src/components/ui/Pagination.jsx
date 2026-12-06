import clsx from 'clsx'

/*
 * Pagination — prev/next + numbered pages with aria-current.
 * Usage: <Pagination page={page} totalPages={10} onChange={setPage} />
 */
export default function Pagination({ page = 1, totalPages = 1, onChange, className }) {
  if (totalPages <= 1) return null
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
  return (
    <nav aria-label="Pagination" className={clsx('flex items-center gap-1', className)}>
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange?.(page - 1)}
        className="rounded-control border border-line bg-surface px-3 py-1.5 text-sm text-content-muted hover:bg-surface-hover disabled:opacity-40"
      >
        Prev
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          aria-current={p === page ? 'page' : undefined}
          onClick={() => onChange?.(p)}
          className={clsx(
            'h-8 w-8 rounded-control text-sm',
            p === page
              ? 'bg-primary text-primary-foreground'
              : 'text-content-muted hover:bg-surface-hover',
          )}
        >
          {p}
        </button>
      ))}
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onChange?.(page + 1)}
        className="rounded-control border border-line bg-surface px-3 py-1.5 text-sm text-content-muted hover:bg-surface-hover disabled:opacity-40"
      >
        Next
      </button>
    </nav>
  )
}
