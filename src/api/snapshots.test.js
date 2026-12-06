import { beforeEach, describe, expect, it } from 'vitest'
import { ensureSnapshot, snapshots } from './snapshots.js'
import { accounts } from './accounts.js'
import { transactions } from './transactions.js'
import { assets } from './assets.js'
import { setClockForTests } from '../utils/clock.js'

beforeEach(() => {
  localStorage.clear()
  setClockForTests(null)
})

describe('ensureSnapshot', () => {
  it('writes one snapshot per day with computed totals', async () => {
    await accounts.create({ name: 'A', type: 'bank', openingBalance: 100000 })
    const acc = (await accounts.list())[0]
    await transactions.create({
      type: 'income',
      amount: 50000,
      date: '2026-12-01',
      accountId: acc.id,
    })
    await assets.create({
      name: 'Gold',
      category: 'investment',
      currentValue: 200000,
      purchaseDate: '2025-01-01',
    })

    const snap = await ensureSnapshot()
    // assets side: 200000 asset + (100000 + 50000) account = 350000
    expect(snap.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(snap.assets).toBe(350000)
    expect(snap.liabilities).toBe(0)
    expect(snap.netWorth).toBe(350000)
    expect(await snapshots.list()).toHaveLength(1)
  })

  it('upserts the same date — last write wins', async () => {
    await ensureSnapshot()
    await assets.create({
      name: 'Extra',
      category: 'other',
      currentValue: 1000,
      purchaseDate: '2025-01-01',
    })
    await ensureSnapshot()
    const all = await snapshots.list()
    expect(all).toHaveLength(1)
    expect(all[0].assets).toBe(1000)
  })

  it('serializes concurrent calls into one snapshot', async () => {
    await Promise.all([ensureSnapshot(), ensureSnapshot(), ensureSnapshot()])
    expect(await snapshots.list()).toHaveLength(1)
  })

  it('writes a new snapshot on a different day', async () => {
    await ensureSnapshot()
    setClockForTests(new Date('2027-01-15T12:00:00'))
    await ensureSnapshot()
    expect(await snapshots.list()).toHaveLength(2)
  })
})
