/*
 * controls.jsx — shared building blocks for Settings sections (6.1).
 * SettingsCard wraps a section; SettingsRow is a label+control line;
 * SettingsToggle is an accessible switch (role="switch", aria-checked).
 */

export function SettingsCard({ title, subtitle, danger, children }) {
  return (
    <section className={`settings-card${danger ? ' danger' : ''}`}>
      {title && <h2>{title}</h2>}
      {subtitle && <p className="settings-subtitle">{subtitle}</p>}
      {children}
    </section>
  )
}

export function SettingsRow({ label, hint, children }) {
  return (
    <div className="settings-row">
      <div>
        {label && <b>{label}</b>}
        {hint && <span className="settings-hint">{hint}</span>}
      </div>
      {children}
    </div>
  )
}

export function SettingsToggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className="settings-toggle"
      onClick={() => onChange(!checked)}
    />
  )
}
