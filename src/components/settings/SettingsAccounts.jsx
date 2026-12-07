import { Link } from 'react-router-dom'
import { SettingsCard } from './controls.jsx'

/*
 * Accounts — Phase 1 link-through to the Accounts page (plan 6.3 builds
 * the real list). No fake "Sync"/"Disconnect" actions.
 */
export default function SettingsAccounts() {
  return (
    <SettingsCard
      title="Accounts"
      subtitle="Bank accounts, cards and wallets tracked in WealthFlow."
    >
      <div className="settings-link-row">
        <div>
          <b>Manage accounts</b>
          <span className="settings-hint">Add, edit and archive accounts</span>
        </div>
        <Link to="/accounts" className="settings-btn primary settings-btn-link">
          Open accounts
        </Link>
      </div>
    </SettingsCard>
  )
}
