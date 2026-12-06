import clsx from 'clsx'

/*
 * Input — styled text input.
 * Usage: <Input value={v} onChange={e => setV(e.target.value)} placeholder="Merchant" />
 */
export default function Input({ className, ...rest }) {
  return (
    <input
      className={clsx(
        'h-10 w-full rounded-control border border-line bg-surface px-3 text-sm text-content placeholder:text-content-faint',
        'focus:border-primary focus:outline-none',
        'disabled:cursor-not-allowed disabled:opacity-60',
        'aria-[invalid=true]:border-danger',
        className,
      )}
      {...rest}
    />
  )
}
