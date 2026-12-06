import { cloneElement, isValidElement, useId } from 'react'
import clsx from 'clsx'

/*
 * Field — label + control + hint/error wrapper with proper association.
 * Clones its single child control to inject id, aria-invalid and
 * aria-describedby. Usage:
 *   <Field label="Amount" error={errors.amount} hint="In rupees">
 *     <Input value={v} onChange={...} />
 *   </Field>
 */
export default function Field({ label, hint, error, children, className }) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const controlId = isValidElement(children) && children.props.id ? children.props.id : id

  const control = isValidElement(children)
    ? cloneElement(children, {
        id: controlId,
        'aria-invalid': error ? true : children.props['aria-invalid'],
        'aria-describedby':
          [children.props['aria-describedby'], error ? errorId : hint ? hintId : null]
            .filter(Boolean)
            .join(' ') || undefined,
      })
    : children

  return (
    <div className={clsx('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={controlId} className="text-sm font-medium text-content">
          {label}
        </label>
      )}
      {control}
      {hint && !error && (
        <p id={hintId} className="text-xs text-content-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs text-danger-text">
          {error}
        </p>
      )}
    </div>
  )
}
