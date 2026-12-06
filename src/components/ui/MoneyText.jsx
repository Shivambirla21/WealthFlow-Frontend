import clsx from 'clsx'
import { formatMoney } from '../../utils/money.js'
import { useSettings } from '../../hooks/useSettings.js'

/*
 * MoneyText — formatted money with direction arrow and semantic colour.
 * `value` is in paise (integer). Positive shows ▲ in success colour,
 * negative ▼ − in danger colour, zero neutral.
 * Usage: <MoneyText value={-125000} signed />
 */
export default function MoneyText({ value = 0, signed = false, className, ...rest }) {
  const { currencySymbol, grouping } = useSettings()
  const direction = value > 0 ? 'up' : value < 0 ? 'down' : 'flat'
  const amount = formatMoney(Math.abs(value), { currency: currencySymbol, grouping })
  const sign = value > 0 ? (signed ? '+' : '') : value < 0 ? '−' : ''

  return (
    <span
      className={clsx(
        direction === 'up' && 'text-success-text',
        direction === 'down' && 'text-danger-text',
        direction === 'flat' && 'text-content-muted',
        className,
      )}
      {...rest}
    >
      {direction === 'up' && '▲ '}
      {direction === 'down' && '▼ '}
      {sign}
      {amount}
    </span>
  )
}
