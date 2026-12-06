import clsx from 'clsx'

/*
 * Skeleton — pulsing placeholder block for loading states.
 * Usage: <Skeleton className="h-4 w-24" />
 */
export default function Skeleton({ className }) {
  return (
    <div
      aria-hidden="true"
      className={clsx('animate-pulse rounded-control bg-surface-hover', className)}
    />
  )
}
