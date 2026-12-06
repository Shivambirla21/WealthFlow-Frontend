import { settingsSchema } from '../domain/schemas/settings.js'
import { DEFAULT_SETTINGS } from '../config/settings.js'
import { collectionKey, ensureMigrated, readJson, writeJson } from './storage.js'

const SETTINGS_KEY = collectionKey('settings')

function readSettings() {
  ensureMigrated()
  const raw = readJson(SETTINGS_KEY)
  if (raw == null) return { ...DEFAULT_SETTINGS }
  const parsed = settingsSchema.safeParse(raw)
  return parsed.success ? parsed.data : { ...DEFAULT_SETTINGS }
}

/*
 * settings.js — singleton resource (not a collection). getSettings
 * returns stored settings merged over DEFAULT_SETTINGS; updateSettings
 * validates the merged result with the zod schema before writing.
 */
export const settingsApi = {
  async get() {
    return readSettings()
  },

  async update(patch = {}) {
    const next = settingsSchema.parse({ ...readSettings(), ...patch })
    writeJson(SETTINGS_KEY, next)
    return next
  },
}
