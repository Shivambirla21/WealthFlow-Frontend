import clsx from 'clsx'

/*
 * Textarea — styled multiline input.
 * Usage: <Textarea rows={3} value={v} onChange={...} placeholder="Notes" />
 */
export default function Textarea({ className, rows = 3, ...rest }) {
  return (
    <textarea
      rows={rows}
      className={clsx(
        'w-full rounded-control border border-line bg-surface px-3 py-2 text-sm text-content placeholder:text-content-faint',
        'focus:border-primary focus:outline-none',
        'disabled:cursor-not-allowed disabled:opacity-60',
        'aria-[invalid=true]:border-danger',
        className,
      )}
      {...rest}
    />
  )
}
