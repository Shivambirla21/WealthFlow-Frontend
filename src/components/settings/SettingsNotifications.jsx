import { useSettings } from '../../hooks/useSettings.js'
import { SettingsCard, SettingsRow, SettingsToggle } from './controls.jsx'

const CHANNELS = [
  { key: 'inApp', label: 'In-app notifications' },
  { key: 'email', label: 'Email notifications' },
  { key: 'push', label: 'Push notifications' },
]

const TYPES = [
  {
    key: 'budgetWarnings',
    label: 'Budget warnings',
    hint: 'When a category nears or passes its limit',
  },
  { key: 'paymentsDue', label: 'Upcoming payments', hint: 'Bills and EMIs due soon' },
  { key: 'largeTransactions', label: 'Large transactions', hint: 'Expenses above your threshold' },
  { key: 'weeklySummary', label: 'Weekly summary', hint: 'A digest of your week' },
]

export default function SettingsNotifications() {
  const { preferences, updateSettings } = useSettings()
  const prefs = preferences?.notifications ?? {}

  const setPref = (key, value) =>
    updateSettings({
      preferences: { ...preferences, notifications: { ...prefs, [key]: value } },
    })

  return (
    <SettingsCard title="Notifications" subtitle="Choose how and when WealthFlow notifies you.">
      <SettingsRow label="Quiet hours" hint="Pause non-critical alerts overnight">
        <SettingsToggle
          checked={prefs.quietHours ?? true}
          onChange={(v) => setPref('quietHours', v)}
          label="Quiet hours"
        />
      </SettingsRow>
      {CHANNELS.map((c) => (
        <SettingsRow key={c.key} label={c.label}>
          <SettingsToggle
            checked={prefs[c.key] ?? c.key === 'inApp'}
            onChange={(v) => setPref(c.key, v)}
            label={c.label}
          />
        </SettingsRow>
      ))}
      {TYPES.map((t) => (
        <SettingsRow key={t.key} label={t.label} hint={t.hint}>
          <SettingsToggle
            checked={prefs[t.key] ?? true}
            onChange={(v) => setPref(t.key, v)}
            label={t.label}
          />
        </SettingsRow>
      ))}
    </SettingsCard>
  )
}
