import { useSettings } from '../../hooks/useSettings.js'
import { formatMoney } from '../../utils/money.js'
import { SettingsCard, SettingsRow } from './controls.jsx'

const CURRENCIES = [
  { value: 'INR', label: '₹ Indian Rupee (INR)' },
  { value: 'USD', label: '$ US Dollar (USD)' },
  { value: 'EUR', label: '€ Euro (EUR)' },
  { value: 'GBP', label: '£ British Pound (GBP)' },
]

const GROUPINGS = [
  { value: 'indian', label: 'Indian (1,00,000)' },
  { value: 'international', label: 'International (100,000)' },
]

const WEEK_STARTS = [
  { value: 1, label: 'Monday' },
  { value: 0, label: 'Sunday' },
]

const FY_STARTS = [
  { value: 4, label: 'April' },
  { value: 1, label: 'January' },
]

export default function SettingsCurrency() {
  const { currency, grouping, weekStart, fyStart, updateSettings } = useSettings()
  const symbol = { INR: '₹', USD: '$', EUR: '€', GBP: '£' }[currency] ?? currency

  return (
    <SettingsCard
      title="Currency & number format"
      subtitle="How amounts and dates are displayed across the app."
    >
      <SettingsRow label="Currency" hint="Default currency for amounts">
        <select
          className="settings-select"
          aria-label="Currency"
          value={currency}
          onChange={(e) => updateSettings({ currency: e.target.value })}
        >
          {CURRENCIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </SettingsRow>
      <SettingsRow label="Number grouping" hint="Digit grouping style">
        <select
          className="settings-select"
          aria-label="Number grouping"
          value={grouping}
          onChange={(e) => updateSettings({ grouping: e.target.value })}
        >
          {GROUPINGS.map((g) => (
            <option key={g.value} value={g.value}>
              {g.label}
            </option>
          ))}
        </select>
      </SettingsRow>
      <SettingsRow label="Week starts on" hint="Used in calendars and weekly views">
        <select
          className="settings-select"
          aria-label="Week starts on"
          value={weekStart}
          onChange={(e) => updateSettings({ weekStart: Number(e.target.value) })}
        >
          {WEEK_STARTS.map((w) => (
            <option key={w.value} value={w.value}>
              {w.label}
            </option>
          ))}
        </select>
      </SettingsRow>
      <SettingsRow label="Financial year starts" hint="Used for yearly reports">
        <select
          className="settings-select"
          aria-label="Financial year starts"
          value={fyStart}
          onChange={(e) => updateSettings({ fyStart: Number(e.target.value) })}
        >
          {FY_STARTS.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>
      </SettingsRow>
      <SettingsRow label="Preview" hint="How amounts will look">
        <b>
          {formatMoney(8462000, { currency: symbol, grouping })} ·{' '}
          {formatMoney(-125050, { currency: symbol, grouping })}
        </b>
      </SettingsRow>
    </SettingsCard>
  )
}
