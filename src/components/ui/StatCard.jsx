import clsx from 'clsx'

/*
 * StatCard — metric card with label, value and optional change indicator.
 * Usage: <StatCard label="Net Worth" value="₹84,620" change={8.4} />
 */
export default function StatCard({ label, value, change, changeLabel, className }) {
  const positive = change != null && change >= 0
  return (
    <div className={clsx('rounded-card border border-line bg-surface p-4', className)}>
      <p className="text-sm text-content-muted">{label}</p>
      <p className="mt-1 text-xl font-bold tracking-tight text-content">{value}</p>
      {change != null && (
        <p
          className={clsx(
            'mt-1 text-xs font-semibold',
            positive ? 'text-success-text' : 'text-danger-text',
          )}
        >
          {positive ? '▲' : '▼'} {Math.abs(change).toFixed(1)}%
          {changeLabel && (
            <span className="ml-1 font-normal text-content-muted">{changeLabel}</span>
          )}
        </p>
      )}
    </div>
  )
}
