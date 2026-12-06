import { beforeEach, describe, expect, it } from 'vitest'
import { loadSampleData } from './index.js'
import { accounts } from '../../api/accounts.js'
import { categories } from '../../api/categories.js'
import { transactions } from '../../api/transactions.js'
import { budgets } from '../../api/budgets.js'
import { goals, contributions } from '../../api/goals.js'
import { assets } from '../../api/assets.js'
import { liabilities } from '../../api/liabilities.js'
import { holdings } from '../../api/holdings.js'
import { recurring } from '../../api/recurring.js'
import { snapshots } from '../../api/snapshots.js'

beforeEach(() => {
  localStorage.clear()
})

describe('loadSampleData', () => {
  it('writes every collection and returns counts', async () => {
    const summary = await loadSampleData()
    expect(summary.transactions).toBeGreaterThan(30)
    expect(await accounts.list()).toHaveLength(summary.accounts)
    expect(await categories.list()).toHaveLength(summary.categories)
    expect(await transactions.list()).toHaveLength(summary.transactions)
    expect(await budgets.list()).toHaveLength(summary.budgets)
    expect(await goals.list()).toHaveLength(summary.goals)
    expect(await contributions.list()).toHaveLength(summary.contributions)
    expect(await assets.list()).toHaveLength(summary.assets)
    expect(await liabilities.list()).toHaveLength(summary.liabilities)
    expect(await holdings.list()).toHaveLength(summary.holdings)
    expect(await recurring.list()).toHaveLength(summary.recurring)
  })

  it('replace mode clears existing data first', async () => {
    await loadSampleData()
    const first = await transactions.list()
    await loadSampleData()
    const second = await transactions.list()
    // Same deterministic dataset → same count, fresh ids.
    expect(second).toHaveLength(first.length)
    expect(second[0].id).not.toBe(first[0].id)
  })

  it('clears stale snapshots so history rebuilds from sample data', async () => {
    await snapshots.create({ date: '2026-01-01', assets: 1, liabilities: 0, netWorth: 1 })
    await loadSampleData()
    expect(await snapshots.list()).toHaveLength(0)
  })
})
