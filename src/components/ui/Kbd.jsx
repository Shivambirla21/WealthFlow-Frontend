import clsx from 'clsx'

/*
 * Kbd — keyboard key hint.
 * Usage: <Kbd>⌘K</Kbd>
 */
export default function Kbd({ className, children }) {
  return (
    <kbd
      className={clsx(
        'inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-line bg-surface px-1.5 text-xs font-medium text-content-muted',
        className,
      )}
    >
      {children}
    </kbd>
  )
}
