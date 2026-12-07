import { useState } from 'react'
import PageContainer from '../components/layout/PageContainer.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import SettingsNavigation from '../components/settings/SettingsNavigation.jsx'
import SettingsProfile from '../components/settings/SettingsProfile.jsx'
import SettingsAppearance from '../components/settings/SettingsAppearance.jsx'
import SettingsSecurity from '../components/settings/SettingsSecurity.jsx'
import SettingsNotifications from '../components/settings/SettingsNotifications.jsx'
import SettingsAccounts from '../components/settings/SettingsAccounts.jsx'
import SettingsCategories from '../components/settings/SettingsCategories.jsx'
import SettingsBudget from '../components/settings/SettingsBudget.jsx'
import SettingsCurrency from '../components/settings/SettingsCurrency.jsx'
import SettingsPrivacy from '../components/settings/SettingsPrivacy.jsx'
import SettingsExport from '../components/settings/SettingsExport.jsx'
import SettingsDelete from '../components/settings/SettingsDelete.jsx'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'

const SECTIONS = {
  profile: SettingsProfile,
  appearance: SettingsAppearance,
  security: SettingsSecurity,
  notifications: SettingsNotifications,
  accounts: SettingsAccounts,
  categories: SettingsCategories,
  budget: SettingsBudget,
  currency: SettingsCurrency,
  privacy: SettingsPrivacy,
  export: SettingsExport,
  delete: SettingsDelete,
}

export default function SettingsPage() {
  useDocumentTitle('Settings')
  const [activeSection, setActiveSection] = useState('profile')
  const ActiveComponent = SECTIONS[activeSection]

  return (
    <PageContainer>
      <PageHeader
        title="Settings"
        subtitle="Manage your account, preferences and data"
        showSearch={false}
        showAddButton={false}
      />
      <div className="settings-layout">
        <SettingsNavigation activeSection={activeSection} onSectionChange={setActiveSection} />
        <div className="settings-content">
          <ActiveComponent />
        </div>
      </div>
    </PageContainer>
  )
}
