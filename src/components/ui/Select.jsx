import clsx from 'clsx'

/*
 * Select — styled native select.
 * Usage: <Select value={v} onChange={e => setV(e.target.value)}><option>A</option></Select>
 */
export default function Select({ className, children, ...rest }) {
  return (
    <select
      className={clsx(
        'h-10 w-full appearance-none rounded-control border border-line bg-surface px-3 pr-8 text-sm text-content',
        "bg-[url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")]",
        'bg-[position:right_0.75rem_center] bg-no-repeat',
        'focus:border-primary focus:outline-none',
        'disabled:cursor-not-allowed disabled:opacity-60',
        'aria-[invalid=true]:border-danger',
        className,
      )}
      {...rest}
    >
      {children}
    </select>
  )
}
