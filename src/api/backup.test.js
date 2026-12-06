import { beforeEach, describe, expect, it } from 'vitest'
import { exportAll, importAll, resetAll } from './backup.js'
import { accounts } from './accounts.js'
import { transactions } from './transactions.js'
import { snapshots } from './snapshots.js'
import { settingsApi } from './settings.js'
import { loadSampleData } from '../data/sample/index.js'

beforeEach(() => {
  localStorage.clear()
})

describe('exportAll / importAll', () => {
  it('round-trips exactly: export → clear → import reproduces data', async () => {
    await loadSampleData()
    await settingsApi.update({ currency: 'USD', grouping: 'international' })
    const before = await exportAll()

    await resetAll()
    expect(await accounts.list()).toHaveLength(0)

    await importAll(before)
    const after = await exportAll()

    // Identical except the exportedAt timestamp.
    expect({ ...after, exportedAt: null }).toEqual({ ...before, exportedAt: null })
  })

  it('rejects invalid payloads without writing anything', async () => {
    await accounts.create({ name: 'Keep', type: 'bank' })
    const bad = { version: 1, data: { accounts: [{ id: 'x' }] } }
    await expect(importAll(bad)).rejects.toThrow(/validation failed/i)
    expect(await accounts.list()).toHaveLength(1)
  })

  it('rejects wrong versions and non-objects', async () => {
    await expect(importAll({ version: 99, data: {} })).rejects.toThrow(/version/i)
    await expect(importAll('nope')).rejects.toThrow()
    await expect(importAll(null)).rejects.toThrow()
  })

  it('merge mode unions by id and keeps local-only records', async () => {
    const local = await accounts.create({ name: 'Local', type: 'bank' })
    const file = {
      version: 1,
      data: {
        accounts: [
          {
            id: local.id,
            name: 'Local Renamed',
            type: 'bank',
            openingBalance: 0,
            currency: 'INR',
            archived: false,
            createdAt: local.createdAt,
          },
          {
            id: 'imported-1',
            name: 'Imported',
            type: 'cash',
            openingBalance: 100,
            currency: 'INR',
            archived: false,
            createdAt: '2026-01-01T00:00:00.000Z',
          },
        ],
      },
    }
    await importAll(file, { mode: 'merge' })
    const all = await accounts.list()
    expect(all).toHaveLength(2)
    expect(all.find((a) => a.id === local.id).name).toBe('Local Renamed')
    expect(all.find((a) => a.id === 'imported-1').name).toBe('Imported')
  })

  it('replace mode drops local-only records', async () => {
    await accounts.create({ name: 'Local', type: 'bank' })
    await importAll({ version: 1, data: { accounts: [] } })
    expect(await accounts.list()).toHaveLength(0)
  })

  it('merge mode merges settings over defaults', async () => {
    await importAll({ version: 1, data: { settings: { currency: 'EUR' } } }, { mode: 'merge' })
    const s = await settingsApi.get()
    expect(s.currency).toBe('EUR')
    expect(s.grouping).toBe('indian') // default preserved
  })
})

describe('resetAll', () => {
  it('clears all collections and restores default settings', async () => {
    await loadSampleData()
    await settingsApi.update({ currency: 'GBP' })
    await resetAll()

    expect(await accounts.list()).toHaveLength(0)
    expect(await transactions.list()).toHaveLength(0)
    expect(await snapshots.list()).toHaveLength(0)
    const s = await settingsApi.get()
    expect(s.currency).toBe('INR')
    expect(s.onboardingDone).toBe(false)
  })
})
