import { useId } from 'react'
import clsx from 'clsx'

/*
 * RadioGroup — fieldset of native radios sharing a name.
 * Usage:
 *   <RadioGroup label="Type" name="type" value={v} onChange={setV}
 *     options={[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]} />
 */
export default function RadioGroup({ label, name, value, onChange, options = [], className }) {
  const autoName = useId()
  const groupName = name ?? autoName
  return (
    <fieldset className={clsx('flex flex-col gap-2', className)}>
      {label && <legend className="mb-1 text-sm font-medium text-content">{label}</legend>}
      {options.map((opt) => {
        const inputId = `${groupName}-${opt.value}`
        return (
          <div key={opt.value} className="flex items-center gap-2.5">
            <input
              id={inputId}
              type="radio"
              name={groupName}
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange?.(opt.value)}
              className="h-4 w-4 cursor-pointer accent-primary"
            />
            <label htmlFor={inputId} className="cursor-pointer text-sm text-content">
              {opt.label}
            </label>
          </div>
        )
      })}
    </fieldset>
  )
}
