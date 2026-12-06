import { describe, expect, it } from 'vitest'
import { budgetSpent, budgetStatus, budgetSummary, evaluateBudget } from './budgets.js'

const budget = (over = {}) => ({
  id: 'b1',
  month: '2026-06',
  categoryId: 'c1',
  limit: 100000,
  ...over,
})

const txn = (over = {}) => ({
  id: 't1',
  type: 'expense',
  amount: 10000,
  date: '2026-06-15',
  accountId: 'a1',
  categoryId: 'c1',
  ...over,
})

describe('budgetStatus', () => {
  it('classifies ok / near / over at the documented thresholds', () => {
    expect(budgetStatus(0)).toBe('ok')
    expect(budgetStatus(0.799)).toBe('ok')
    expect(budgetStatus(0.8)).toBe('near')
    expect(budgetStatus(1)).toBe('near')
    expect(budgetStatus(1.01)).toBe('over')
    expect(budgetStatus(Infinity)).toBe('over')
  })

  it('treats null/non-finite percent as ok', () => {
    expect(budgetStatus(null)).toBe('ok')
    expect(budgetStatus(NaN)).toBe('ok')
  })
})

describe('budgetSpent', () => {
  it('sums only matching-category expenses in the budget month', () => {
    const txns = [
      txn({ id: 'a', amount: 10000 }),
      txn({ id: 'b', amount: 20000, categoryId: 'c1' }),
      txn({ id: 'c', amount: 50000, categoryId: 'c2' }), // wrong category
      txn({ id: 'd', amount: 70000, categoryId: 'c1', date: '2026-07-01' }), // wrong month
      txn({ id: 'e', amount: 90000, categoryId: 'c1', date: '2026-05-31' }), // wrong month
      txn({ id: 'f', amount: 110000, categoryId: 'c1', type: 'income' }), // not expense
      txn({ id: 'g', amount: 130000, categoryId: 'c1', type: 'transfer' }), // not expense
      txn({ id: 'h', amount: 150000, categoryId: 'c1', date: '2026-06-30' }), // boundary in
    ]
    expect(budgetSpent(budget(), txns)).toBe(180000)
  })

  it('handles empty and malformed input', () => {
    expect(budgetSpent(budget(), [])).toBe(0)
    expect(budgetSpent(budget(), null)).toBe(0)
    expect(budgetSpent({}, [{ type: 'expense', amount: 5, date: 'x' }])).toBe(0)
  })
})

describe('evaluateBudget', () => {
  it('reports spent, remaining, percent and status', () => {
    const r = evaluateBudget(budget({ limit: 100000 }), [
      txn({ amount: 50000 }),
      txn({ id: 't2', amount: 30000 }),
    ])
    expect(r.spent).toBe(80000)
    expect(r.remaining).toBe(20000)
    expect(r.percent).toBeCloseTo(0.8)
    expect(r.status).toBe('near')
  })

  it('returns negative remaining when over budget', () => {
    const r = evaluateBudget(budget({ limit: 10000 }), [txn({ amount: 25000 })])
    expect(r.remaining).toBe(-15000)
    expect(r.percent).toBe(2.5)
    expect(r.status).toBe('over')
  })

  it('handles zero-limit budgets', () => {
    const empty = evaluateBudget(budget({ limit: 0 }), [])
    expect(empty.percent).toBeNull()
    expect(empty.status).toBe('ok')
    const spent = evaluateBudget(budget({ limit: 0 }), [txn({ amount: 1 })])
    expect(spent.percent).toBeNull()
    expect(spent.status).toBe('over')
  })
})

describe('budgetSummary', () => {
  it('aggregates budgets for a single month', () => {
    const budgets = [
      budget({ id: 'b1', categoryId: 'c1', limit: 100000 }),
      budget({ id: 'b2', categoryId: 'c2', limit: 50000 }),
      budget({ id: 'b3', month: '2026-07', categoryId: 'c1', limit: 999999 }),
    ]
    const txns = [
      txn({ amount: 40000, categoryId: 'c1' }),
      txn({ id: 't2', amount: 30000, categoryId: 'c2' }),
    ]
    const s = budgetSummary(budgets, txns, { month: '2026-06' })
    expect(s.budgets).toHaveLength(2)
    expect(s.totalLimit).toBe(150000)
    expect(s.totalSpent).toBe(70000)
    expect(s.totalRemaining).toBe(80000)
    expect(s.percent).toBeCloseTo(70000 / 150000)
    expect(s.status).toBe('ok') // 46.7% < 80%
  })

  it('filters by month when given, includes all months otherwise', () => {
    const budgets = [budget(), budget({ id: 'b2', month: '2026-07' })]
    expect(budgetSummary(budgets, [], { month: '2026-07' }).budgets).toHaveLength(1)
    expect(budgetSummary(budgets, []).budgets).toHaveLength(2)
  })

  it('handles empty input', () => {
    const s = budgetSummary([], [])
    expect(s.budgets).toEqual([])
    expect(s.totalLimit).toBe(0)
    expect(s.percent).toBeNull()
    expect(s.status).toBe('ok')
    expect(budgetSummary(null, null).budgets).toEqual([])
  })

  it('reports over when spend exists with zero total limit', () => {
    const s = budgetSummary([budget({ limit: 0 })], [txn({ amount: 500 })], {
      month: '2026-06',
    })
    expect(s.percent).toBeNull()
    expect(s.status).toBe('over')
  })
})
