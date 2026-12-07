import { useSettings } from '../../hooks/useSettings.js'
import { useTheme } from '../../hooks/useTheme.js'
import { SettingsCard, SettingsRow } from './controls.jsx'

const THEMES = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
]

const DENSITIES = [
  { value: 'comfortable', label: 'Comfortable', hint: 'More space' },
  { value: 'compact', label: 'Compact', hint: 'More data' },
]

const ACCENTS = [
  'var(--color-primary)',
  'var(--color-accent-sky)',
  'var(--color-secondary)',
  'var(--color-warning)',
  'var(--color-accent-pink)',
]

export default function SettingsAppearance() {
  const { density, preferences, updateSettings } = useSettings()
  const { theme, setTheme } = useTheme()
  const accentColor = preferences?.accentColor ?? ACCENTS[0]

  const setAccent = (color) => {
    document.documentElement.style.setProperty('--primary', color)
    updateSettings({ preferences: { ...preferences, accentColor: color } })
  }

  return (
    <SettingsCard
      title="Appearance"
      subtitle="Make WealthFlow feel like yours. Changes apply instantly."
    >
      <SettingsRow label="Theme" hint="Light, dark or follow your device">
        <div className="settings-swatches" role="group" aria-label="Theme">
          {THEMES.map((t) => (
            <button
              key={t.value}
              type="button"
              className="settings-btn"
              aria-pressed={theme === t.value}
              onClick={() => setTheme(t.value)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </SettingsRow>

      <SettingsRow label="Dashboard density" hint="How much space between elements">
        <div className="settings-swatches" role="group" aria-label="Density">
          {DENSITIES.map((d) => (
            <button
              key={d.value}
              type="button"
              className="settings-btn"
              aria-pressed={density === d.value}
              onClick={() => updateSettings({ density: d.value })}
            >
              {d.label}
            </button>
          ))}
        </div>
      </SettingsRow>

      <SettingsRow label="Accent color" hint="Used for buttons and highlights">
        <div className="settings-swatches" role="group" aria-label="Accent color">
          {ACCENTS.map((c) => (
            <button
              key={c}
              type="button"
              className="settings-swatch"
              style={{ background: c }}
              aria-pressed={accentColor === c}
              aria-label={`Accent ${c}`}
              onClick={() => setAccent(c)}
            >
              {accentColor === c ? '✓' : ''}
            </button>
          ))}
        </div>
      </SettingsRow>
    </SettingsCard>
  )
}
