import { useState } from 'react'
import { toPaise } from '../../utils/money.js'
import { useSettings } from '../../hooks/useSettings.js'
import Input from './Input.jsx'

const toText = (paise, locale) => {
  if (paise == null) return ''
  const rupees = paise / 100
  return rupees.toLocaleString(locale, {
    minimumFractionDigits: Number.isInteger(rupees) ? 0 : 2,
    maximumFractionDigits: 2,
  })
}

/*
 * MoneyInput — user types rupees, onChange receives integer paise.
 * `value` is in paise; `null`/`undefined` renders empty. The text field
 * resyncs when `value` changes externally (render-time adjustment).
 * Usage: <MoneyInput value={paise} onChange={setPaise} placeholder="0.00" />
 */
export default function MoneyInput({ value, onChange, ...rest }) {
  const { currencySymbol, numberLocale } = useSettings()
  const [text, setText] = useState(() => toText(value, numberLocale))
  const [prevValue, setPrevValue] = useState(value)

  if (value !== prevValue) {
    setPrevValue(value)
    setText(toText(value, numberLocale))
  }

  const handleChange = (event) => {
    const raw = event.target.value.replace(/[^0-9.]/g, '')
    const parts = raw.split('.')
    const normalized = parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : raw
    setText(normalized)
    const num = parseFloat(normalized)
    onChange?.(Number.isNaN(num) ? null : toPaise(num))
  }

  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-content-muted">
        {currencySymbol}
      </span>
      <Input inputMode="decimal" className="pl-8" value={text} onChange={handleChange} {...rest} />
    </div>
  )
}
