import { beforeEach, describe, expect, it } from 'vitest'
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

beforeEach(() => {
  localStorage.clear()
})

const roundTrip = async (client, input) => {
  const created = await client.create(input)
  expect(created.id).toBeTruthy()
  expect(await client.get(created.id)).toEqual(created)
  const updated = await client.update(created.id, { name: created.name ?? 'x' })
  expect(updated).not.toBeNull()
  expect(await client.remove(created.id)).toBe(true)
  expect(await client.list()).toHaveLength(0)
  return created
}

describe('resource modules', () => {
  it('accounts round-trip with defaults', async () => {
    const acc = await accounts.create({ name: 'HDFC', type: 'bank' })
    expect(acc.currency).toBe('INR')
    expect(acc.archived).toBe(false)
    expect(acc.openingBalance).toBe(0)
    expect(acc.createdAt).toBeTruthy()
  })

  it('categories round-trip', async () => {
    await roundTrip(categories, { name: 'Food', kind: 'expense' })
  })

  it('transactions round-trip', async () => {
    await roundTrip(transactions, {
      type: 'expense',
      amount: 10000,
      date: '2026-12-01',
      accountId: 'acc-1',
    })
  })

  it('budgets round-trip', async () => {
    await roundTrip(budgets, { month: '2026-12', categoryId: 'cat-1', limit: 500000 })
  })

  it('goals and contributions round-trip', async () => {
    await roundTrip(goals, {
      name: 'Fund',
      targetAmount: 1000000,
      targetDate: '2027-01-01',
      monthlyContribution: 10000,
    })
    await roundTrip(contributions, { goalId: 'g1', amount: 10000, date: '2026-12-01' })
  })

  it('assets round-trip', async () => {
    const a = await assets.create({
      name: 'Gold',
      category: 'investment',
      currentValue: 500000,
      purchaseDate: '2025-01-01',
    })
    expect(a.valuations).toEqual([])
  })

  it('liabilities round-trip', async () => {
    await liabilities.create({
      name: 'Card',
      kind: 'credit-card',
      originalAmount: 100000,
      balance: 40000,
      startDate: '2026-01-01',
    })
    expect(await liabilities.list()).toHaveLength(1)
  })

  it('holdings round-trip', async () => {
    await roundTrip(holdings, {
      name: 'Fund',
      assetClass: 'mutual-fund',
      quantity: 10,
      avgPrice: 10000,
      currentPrice: 11000,
    })
  })

  it('recurring round-trip with defaults', async () => {
    const r = await recurring.create({
      name: 'Rent',
      amount: -350000,
      billing: 'monthly',
      nextDueDate: '2026-12-05',
    })
    expect(r.active).toBe(true)
    expect(r.history).toEqual([])
  })

  it('snapshots round-trip (keyed by date, no id)', async () => {
    await snapshots.create({
      date: '2026-12-06',
      assets: 100,
      liabilities: 50,
      netWorth: 50,
    })
    const all = await snapshots.list()
    expect(all).toHaveLength(1)
    expect(all[0].date).toBe('2026-12-06')
    expect(all[0].netWorth).toBe(50)
  })

  it('notifications and insights round-trip', async () => {
    await roundTrip(notifications, { read: false, dismissed: false })
    await roundTrip(insights, { dismissed: false })
  })

  it('settings get returns defaults, update validates and persists', async () => {
    const initial = await settingsApi.get()
    expect(initial.currency).toBe('INR')
    expect(initial.onboardingDone).toBe(false)

    const updated = await settingsApi.update({ currency: 'USD', grouping: 'international' })
    expect(updated.currency).toBe('USD')
    expect((await settingsApi.get()).grouping).toBe('international')

    await expect(settingsApi.update({ theme: 'sepia' })).rejects.toThrow()
  })
})
