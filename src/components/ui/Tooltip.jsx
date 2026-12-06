import clsx from 'clsx'

/*
 * Tooltip — CSS-only tooltip shown on hover/focus.
 * Usage: <Tooltip content="Net worth over time"><button>Info</button></Tooltip>
 */
export default function Tooltip({ content, children, className }) {
  return (
    <span className={clsx('group relative inline-flex', className)}>
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-modal mb-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-line bg-surface px-2.5 py-1 text-xs text-content opacity-0 shadow-primary transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
      >
        {content}
      </span>
    </span>
  )
}
