import clsx from 'clsx'

/*
 * ProgressBar — determinate progress with role="progressbar" and value text.
 * Usage: <ProgressBar value={72} max={100} label="Budget used" />
 */
export default function ProgressBar({ value = 0, max = 100, label, tone = 'primary', className }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  const tones = {
    primary: 'bg-primary',
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-danger',
  }
  return (
    <div className={clsx('flex flex-col gap-1.5', className)}>
      {(label || value != null) && (
        <div className="flex items-center justify-between text-xs text-content-muted">
          {label && <span>{label}</span>}
          <span>
            {value.toLocaleString()}/{max.toLocaleString()}
          </span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className="h-2 w-full overflow-hidden rounded-full bg-surface-hover"
      >
        <div
          className={clsx('h-full rounded-full transition-all', tones[tone])}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
