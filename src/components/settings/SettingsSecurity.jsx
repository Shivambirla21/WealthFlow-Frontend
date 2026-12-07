import { SettingsCard, SettingsRow } from './controls.jsx'

/*
 * Security — Phase 1 is a local profile only (no cloud account, no real
 * credentials). Password/2FA UI is shown disabled with an explanatory
 * note per plan 6.1.
 */
export default function SettingsSecurity() {
  return (
    <SettingsCard title="Security" subtitle="Keep your account and data safe.">
      <SettingsRow label="Password" hint="Last changed 3 months ago">
        <button
          type="button"
          className="settings-btn"
          disabled
          title="Available with cloud accounts"
        >
          Change password
        </button>
      </SettingsRow>
      <SettingsRow label="Two-factor authentication" hint="Available with cloud accounts">
        <button
          type="button"
          role="switch"
          aria-checked={false}
          aria-label="Two-factor authentication"
          className="settings-toggle"
          disabled
        />
      </SettingsRow>
      <div className="settings-row">
        <p className="settings-hint" style={{ margin: 0 }}>
          WealthFlow Phase 1 stores your data locally on this device — there is no cloud account,
          password or remote session to secure. Sign-in security arrives with the backend in a later
          phase.
        </p>
      </div>
    </SettingsCard>
  )
}
