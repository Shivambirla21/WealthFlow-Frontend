/*
 * storage.js — namespaced localStorage access for the data layer (D1).
 * Keys live under `wf:v1:*`; a top-level `wf:version` tracks the storage
 * schema version with a migrations map for future upgrades.
 * Parse and quota errors are caught, reported via a `storage-error`
 * window event (UI banner lands in 7.8), and never thrown to callers.
 */

export const STORAGE_VERSION = 1
export const STORAGE_PREFIX = 'wf:v1:'
const VERSION_KEY = 'wf:version'

/*
 * migrations[fromVersion] upgrades every collection written by that
 * version. Runs once on first access when the stored version is older.
 * v1 needs no transforms; later versions add entries here.
 */
const MIGRATIONS = {}

export function emitStorageError(detail) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent('storage-error', { detail }))
}

export function collectionKey(name) {
  return `${STORAGE_PREFIX}${name}`
}

function storage() {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function storageGet(key) {
  const store = storage()
  if (!store) return null
  try {
    return store.getItem(key)
  } catch (error) {
    emitStorageError({ key, reason: 'read', error: String(error) })
    return null
  }
}

export function storageSet(key, value) {
  const store = storage()
  if (!store) return false
  try {
    store.setItem(key, value)
    return true
  } catch (error) {
    emitStorageError({ key, reason: 'write', error: String(error) })
    return false
  }
}

export function storageRemove(key) {
  const store = storage()
  if (!store) return
  try {
    store.removeItem(key)
  } catch (error) {
    emitStorageError({ key, reason: 'remove', error: String(error) })
  }
}

export function storageKeys() {
  const store = storage()
  if (!store) return []
  try {
    const keys = []
    for (let i = 0; i < store.length; i += 1) {
      const key = store.key(i)
      if (key?.startsWith('wf:')) keys.push(key)
    }
    return keys
  } catch (error) {
    emitStorageError({ reason: 'list', error: String(error) })
    return []
  }
}

export function readJson(key, fallback = null) {
  const raw = storageGet(key)
  if (raw == null) return fallback
  try {
    return JSON.parse(raw)
  } catch (error) {
    emitStorageError({ key, reason: 'parse', error: String(error) })
    return fallback
  }
}

export function writeJson(key, value) {
  return storageSet(key, JSON.stringify(value))
}

function storedVersion() {
  const raw = storageGet(VERSION_KEY)
  const version = raw == null ? null : Number(raw)
  return Number.isInteger(version) ? version : null
}

function runMigrations() {
  const from = storedVersion()
  if (from == null) {
    writeJson(VERSION_KEY, STORAGE_VERSION)
    return
  }
  for (let v = from; v < STORAGE_VERSION; v += 1) {
    const migrate = MIGRATIONS[v]
    if (!migrate) continue
    for (const key of storageKeys()) {
      if (!key.startsWith(STORAGE_PREFIX)) continue
      const name = key.slice(STORAGE_PREFIX.length)
      const data = readJson(key)
      if (data === null) continue
      writeJson(key, migrate(name, data))
    }
  }
  writeJson(VERSION_KEY, STORAGE_VERSION)
}

// Runs migrations once per page load, before any collection is read.
let migrated = false
export function ensureMigrated() {
  if (migrated) return
  migrated = true
  runMigrations()
}
