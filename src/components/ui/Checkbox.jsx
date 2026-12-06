import { useId } from 'react'
import clsx from 'clsx'

/*
 * Checkbox — labelled native checkbox.
 * Usage: <Checkbox label="Recurring" checked={on} onChange={setOn} />
 */
export default function Checkbox({ label, className, id, ...rest }) {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <div className={clsx('flex items-center gap-2.5', className)}>
      <input
        id={inputId}
        type="checkbox"
        className="h-4 w-4 cursor-pointer rounded border-line accent-primary"
        {...rest}
      />
      {label && (
        <label htmlFor={inputId} className="cursor-pointer text-sm text-content">
          {label}
        </label>
      )}
    </div>
  )
}
