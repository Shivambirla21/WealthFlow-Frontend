import { useMemo, useState } from 'react'
import { DEFAULT_SETTINGS } from '../config/settings.js'
import { SettingsContext } from './settings-context.js'

export default function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)

  const updateSettings = (patch) => {
    setSettings((current) => ({ ...current, ...patch }))
  }

  const value = useMemo(() => ({ settings, updateSettings }), [settings])

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
