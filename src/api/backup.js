import { accounts } from './accounts.js'
import { categories } from './categories.js'
import { transactions } from './transactions.js'
import { budgets } from './budgets.js'
import { contributions, goals } from './goals.js'
import { assets } from './assets.js'
import { liabilities } from './liabilities.js'
import { holdings } from './holdings.js'
import { recurring } from './recurring.js'
import { snapshots } from './snapshots.js'
import { insights, notifications } from './notifications.js'
import { settingsApi } from './settings.js'
import { accountSchema } from '../domain/schemas/account.js'
import { assetSchema } from '../domain/schemas/asset.js'
import { budgetSchema } from '../domain/schemas/budget.js'
import { categorySchema } from '../domain/schemas/category.js'
import { contributionSchema, goalSchema } from '../domain/schemas/goal.js'
import { holdingSchema } from '../domain/schemas/holding.js'
import { insightStateSchema, notificationStateSchema } from '../domain/schemas/state.js'
import { liabilitySchema } from '../domain/schemas/liability.js'
import { recurringSchema } from '../domain/schemas/recurring.js'
import { settingsSchema } from '../domain/schemas/settings.js'
import { snapshotSchema } from '../domain/schemas/snapshot.js'
import { transactionSchema } from '../domain/schemas/transaction.js'
import { collectionKey, readJson, storageKeys, storageRemove, writeJson } from './storage.js'
import { DEFAULT_SETTINGS } from '../config/settings.js'
import { now } from '../utils/clock.js'

export const EXPORT_VERSION = 1

/*
 * backup.js — versioned JSON export/import and reset (plan 3.9).
 * Entities round-trip exactly: import writes validated records as-is,
 * preserving ids and createdAt (client.create would regenerate them).
 */

const COLLECTIONS = {
  accounts: { client: accounts, schema: accountSchema },
  categories: { client: categories, schema: categorySchema },
  transactions: { client: transactions, schema: transactionSchema },
  budgets: { client: budgets, schema: budgetSchema },
  goals: { client: goals, schema: goalSchema },
  contributions: { client: contributions, schema: contributionSchema },
  assets: { client: assets, schema: assetSchema },
  liabilities: { client: liabilities, schema: liabilitySchema },
  holdings: { client: holdings, schema: holdingSchema },
  recurring: { client: recurring, schema: recurringSchema },
  snapshots: { client: snapshots, schema: snapshotSchema },
  notifications: { client: notifications, schema: notificationStateSchema },
  insights: { client: insights, schema: insightStateSchema },
}

const entityKey = (item) => item.id ?? item.date

export async function exportAll() {
  const data = {}
  for (const [name, { client }] of Object.entries(COLLECTIONS)) {
    data[name] = await client.list()
  }
  data.settings = await settingsApi.get()
  return {
    version: EXPORT_VERSION,
    exportedAt: now().toISOString(),
    app: 'wealthflow',
    data,
  }
}

function validatePayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Import file is not a WealthFlow export.')
  }
  if (payload.version !== EXPORT_VERSION) {
    throw new Error(`Unsupported export version: ${payload.version ?? 'missing'}`)
  }
  const data = payload.data
  if (!data || typeof data !== 'object') {
    throw new Error('Import file has no data section.')
  }

  const errors = []
  const validated = {}
  for (const [name, { schema }] of Object.entries(COLLECTIONS)) {
    const raw = data[name] ?? []
    if (!Array.isArray(raw)) {
      errors.push(`${name}: expected an array`)
      continue
    }
    const items = []
    raw.forEach((item, index) => {
      const parsed = schema.safeParse(item)
      if (parsed.success) items.push(parsed.data)
      else errors.push(`${name}[${index}]: ${parsed.error.issues[0]?.message ?? 'invalid'}`)
    })
    validated[name] = items
  }

  if (data.settings != null) {
    // Settings may be partial in hand-edited files; merged over
    // DEFAULT_SETTINGS before writing so storage always stays complete.
    const parsed = settingsSchema.partial().safeParse(data.settings)
    if (parsed.success) validated.settings = parsed.data
    else errors.push(`settings: ${parsed.error.issues[0]?.message ?? 'invalid'}`)
  }

  if (errors.length > 0) {
    throw new Error(`Import validation failed:\n${errors.slice(0, 10).join('\n')}`)
  }
  return validated
}

/*
 * importAll(payload, { mode }) — mode 'replace' (default) overwrites all
 * collections; 'merge' upserts by entity key (id, or date for
 * snapshots), keeping local records that aren't in the file.
 */
export async function importAll(payload, { mode = 'replace' } = {}) {
  const validated = validatePayload(payload)

  for (const [name, { client }] of Object.entries(COLLECTIONS)) {
    const key = collectionKey(name)
    if (mode === 'replace') {
      writeJson(key, validated[name])
      continue
    }
    const existing = await client.list()
    const incomingKeys = new Set(validated[name].map(entityKey))
    const merged = [
      ...existing.filter((item) => !incomingKeys.has(entityKey(item))),
      ...validated[name],
    ]
    writeJson(key, merged)
  }

  if (validated.settings) {
    const key = collectionKey('settings')
    if (mode === 'replace') {
      writeJson(key, { ...DEFAULT_SETTINGS, ...validated.settings })
    } else {
      const current = readJson(key, {})
      writeJson(key, { ...DEFAULT_SETTINGS, ...current, ...validated.settings })
    }
  }

  return { mode, collections: Object.keys(COLLECTIONS).length }
}

/*
 * resetAll() — wipes every wf:v1:* collection and restores default
 * settings. The caller is responsible for typed user confirmation.
 */
export async function resetAll() {
  for (const key of storageKeys()) {
    if (key.startsWith('wf:v1:')) storageRemove(key)
  }
  writeJson(collectionKey('settings'), { ...DEFAULT_SETTINGS })
}
