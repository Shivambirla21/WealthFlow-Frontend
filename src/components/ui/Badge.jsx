import clsx from 'clsx'

/*
 * Badge — small status pill.
 * Usage: <Badge tone="success">Active</Badge>
 */
const tones = {
  neutral: 'bg-surface-hover text-content-muted',
  primary: 'bg-primary-soft text-primary-text',
  success: 'bg-emerald-500/15 text-success-text',
  warning: 'bg-amber-500/15 text-warning-text',
  danger: 'bg-red-500/15 text-danger-text',
}

export default function Badge({ tone = 'neutral', className, children, ...rest }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
        tones[tone],
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  )
}
