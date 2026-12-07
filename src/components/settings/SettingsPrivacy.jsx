import { useSettings } from '../../hooks/useSettings.js'
import { SettingsCard, SettingsRow, SettingsToggle } from './controls.jsx'

export default function SettingsPrivacy() {
  const { hideBalances, updateSettings } = useSettings()

  return (
    <SettingsCard title="Data & Privacy" subtitle="You decide how your information is used.">
      <SettingsRow
        label="Hide balances on launch"
        hint="Mask amounts until you choose to reveal them"
      >
        <SettingsToggle
          checked={hideBalances}
          onChange={(v) => updateSettings({ hideBalances: v })}
          label="Hide balances on launch"
        />
      </SettingsRow>
      <SettingsRow
        label="Local-only data"
        hint="Everything stays in this browser's storage — nothing is sent anywhere"
      />
    </SettingsCard>
  )
}
