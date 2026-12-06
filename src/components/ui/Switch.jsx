import clsx from 'clsx'

/*
 * Switch — toggle with role="switch" and aria-checked.
 * Usage: <Switch checked={on} onChange={setOn} label="Enable alerts" />
 */
export default function Switch({ checked = false, onChange, label, disabled = false, className }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={clsx(
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-60',
        checked ? 'bg-primary' : 'bg-line-strong',
        className,
      )}
    >
      <span
        className={clsx(
          'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform',
          checked ? 'translate-x-[22px]' : 'translate-x-0.5',
        )}
        aria-hidden="true"
      />
      {label && <span className="sr-only">{label}</span>}
    </button>
  )
}
