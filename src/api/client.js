import { newId } from '../utils/id.js'
import { now } from '../utils/clock.js'
import { collectionKey, emitStorageError, ensureMigrated, readJson, writeJson } from './storage.js'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/*
 * localClient — Promise-based data client backed by localStorage, shaped
 * like the future HTTP client (D1/D5). Every entity is validated with its
 * zod schema on write; reads drop corrupt entries and report them via
 * the `storage-error` event.
 *
 * Usage:
 *   const accounts = localClient('accounts', accountSchema, {
 *     defaults: { type: 'bank', currency: 'INR', archived: false },
 *   })
 *   await accounts.list()
 */
export function localClient(collection, schema, { defaults = {}, latency = 0 } = {}) {
  const key = collectionKey(collection)
  const delay = import.meta.env.DEV ? latency : 0

  const readAll = () => {
    ensureMigrated()
    const raw = readJson(key, [])
    if (!Array.isArray(raw)) return []
    const valid = []
    for (const item of raw) {
      const parsed = schema.safeParse(item)
      if (parsed.success) {
        valid.push(parsed.data)
      } else {
        emitStorageError({ key, reason: 'schema', issues: parsed.error.issues })
      }
    }
    return valid
  }

  const writeAll = (items) => writeJson(key, items)

  // Builds the entity create() would store, without writing — used for
  // optimistic updates so the placeholder is schema-valid.
  const prepare = (input = {}) =>
    schema.parse({
      ...defaults,
      ...input,
      id: newId(),
      createdAt: now().toISOString(),
    })

  return {
    prepare,

    async list() {
      if (delay) await sleep(delay)
      return readAll()
    },

    async get(id) {
      if (delay) await sleep(delay)
      return readAll().find((item) => item.id === id) ?? null
    },

    async create(input = {}) {
      if (delay) await sleep(delay)
      const entity = prepare(input)
      const items = readAll()
      items.push(entity)
      writeAll(items)
      return entity
    },

    async update(id, patch = {}) {
      if (delay) await sleep(delay)
      const items = readAll()
      const index = items.findIndex((item) => item.id === id)
      if (index === -1) return null
      const safePatch = { ...patch }
      delete safePatch.id
      delete safePatch.createdAt
      const entity = schema.parse({ ...items[index], ...safePatch })
      items[index] = entity
      writeAll(items)
      return entity
    },

    async remove(id) {
      if (delay) await sleep(delay)
      const items = readAll()
      const next = items.filter((item) => item.id !== id)
      if (next.length === items.length) return false
      writeAll(next)
      return true
    },
  }
}
