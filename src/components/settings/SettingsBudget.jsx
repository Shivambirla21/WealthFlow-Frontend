import { useSettings } from '../../hooks/useSettings.js'
import MoneyInput from '../ui/MoneyInput.jsx'
import { SettingsCard, SettingsRow, SettingsToggle } from './controls.jsx'

const MONTH_STARTS = [1, 5, 15, 25, 28]

export default function SettingsBudget() {
  const { defaultMonthlyBudget, preferences, updateSettings } = useSettings()
  const prefs = preferences ?? {}

  const setPref = (key, value) => updateSettings({ preferences: { ...prefs, [key]: value } })

  return (
    <SettingsCard title="Budget preferences" subtitle="Defaults for how budgets behave.">
      <SettingsRow label="Default monthly budget" hint="Used when you create a new month">
        <MoneyInput
          aria-label="Default monthly budget"
          value={defaultMonthlyBudget ?? null}
          onChange={(paise) => updateSettings({ defaultMonthlyBudget: paise })}
        />
      </SettingsRow>
      <SettingsRow label="Month starts on" hint="Day your budget month begins">
        <select
          className="settings-select"
          aria-label="Budget month start day"
          value={prefs.budgetMonthStart ?? 1}
          onChange={(e) => setPref('budgetMonthStart', Number(e.target.value))}
        >
          {MONTH_STARTS.map((d) => (
            <option key={d} value={d}>
              {d === 1 ? '1st' : `${d}${d === 25 ? 'th' : d === 28 ? 'th' : 'th'}`}
            </option>
          ))}
        </select>
      </SettingsRow>
      <SettingsRow label="Alert threshold" hint="Warn me when a category reaches this level">
        <span className="settings-inline">
          <input
            type="range"
            min="50"
            max="100"
            step="5"
            aria-label="Alert threshold"
            value={prefs.budgetAlertThreshold ?? 80}
            onChange={(e) => setPref('budgetAlertThreshold', Number(e.target.value))}
          />
          <b>{prefs.budgetAlertThreshold ?? 80}%</b>
        </span>
      </SettingsRow>
      <SettingsRow label="Roll over unused budget" hint="Carry what's left into next month">
        <SettingsToggle
          checked={prefs.budgetRollover ?? false}
          onChange={(v) => setPref('budgetRollover', v)}
          label="Roll over unused budget"
        />
      </SettingsRow>
      <SettingsRow
        label="Include recurring bills automatically"
        hint="Pre-fill budgets with known payments"
      >
        <SettingsToggle
          checked={prefs.budgetAutoFillRecurring ?? true}
          onChange={(v) => setPref('budgetAutoFillRecurring', v)}
          label="Include recurring bills automatically"
        />
      </SettingsRow>
    </SettingsCard>
  )
}
