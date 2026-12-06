import clsx from 'clsx'

/*
 * DateInput — styled native date input.
 * Usage: <DateInput value={isoDate} onChange={e => setDate(e.target.value)} />
 */
export default function DateInput({ className, ...rest }) {
  return (
    <input
      type="date"
      className={clsx(
        'h-10 w-full rounded-control border border-line bg-surface px-3 text-sm text-content',
        'focus:border-primary focus:outline-none',
        'disabled:cursor-not-allowed disabled:opacity-60',
        'aria-[invalid=true]:border-danger',
        '[&::-webkit-calendar-picker-indicator]:opacity-60',
        className,
      )}
      {...rest}
    />
  )
}
