const SECTIONS = [
  { id: 'profile', label: 'Profile', icon: '👤' },
  { id: 'appearance', label: 'Appearance', icon: '🎨' },
  { id: 'security', label: 'Security', icon: '🔒' },
  { id: 'notifications', label: 'Notifications', icon: '🔔' },
  { id: 'accounts', label: 'Accounts', icon: '🏦' },
  { id: 'categories', label: 'Categories', icon: '🏷' },
  { id: 'budget', label: 'Budget preferences', icon: '🎯' },
  { id: 'currency', label: 'Currency', icon: '💱' },
  { id: 'privacy', label: 'Data & Privacy', icon: '🛡' },
  { id: 'export', label: 'Export data', icon: '⬇' },
  { id: 'delete', label: 'Delete account', icon: '⚠' },
]

export default function SettingsNavigation({ activeSection, onSectionChange }) {
  return (
    <nav className="settings-nav" aria-label="Settings sections">
      {SECTIONS.map((section) => (
        <button
          key={section.id}
          type="button"
          className={`settings-nav-item${activeSection === section.id ? ' active' : ''}${section.id === 'delete' ? ' danger' : ''}`}
          aria-current={activeSection === section.id ? 'true' : undefined}
          onClick={() => onSectionChange(section.id)}
        >
          <span aria-hidden="true">{section.icon}</span>
          {section.label}
        </button>
      ))}
    </nav>
  )
}
