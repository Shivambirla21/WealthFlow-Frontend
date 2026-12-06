import { useMemo } from 'react'
import { DEFAULT_SETTINGS } from '../config/settings.js'
import { useSettingsQuery, useUpdateSettings } from '../hooks/queries/useSettingsQuery.js'
import { SettingsContext } from './settings-context.js'

/*
 * SettingsProvider — backed by the persisted settings resource
 * (api/settings.js via React Query). Must be rendered inside
 * QueryClientProvider. updateSettings patches optimistically through
 * useUpdateSettings.
 */
export default function SettingsProvider({ children }) {
  const { data } = useSettingsQuery()
  const updateMutation = useUpdateSettings()

  const settings = data ?? DEFAULT_SETTINGS
  const updateSettings = useMemo(() => (patch) => updateMutation.mutate(patch), [updateMutation])

  const value = useMemo(() => ({ settings, updateSettings }), [settings, updateSettings])

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
