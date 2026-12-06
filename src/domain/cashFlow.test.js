import { describe, expect, it } from 'vitest'
import { cashFlowByCategory, cashFlowSummary, monthlySeries, savingsRate } from './cashFlow.js'

const txn = (over = {}) => ({
  id: over.id ?? 't1',
  type: 'expense',
  amount: 10000,
  date: '2026-06-15',
  accountId: 'a1',
  categoryId: 'c1',
  ...over,
})

const categories = [
  { id: 'c1', name: 'Food', kind: 'expense' },
  { id: 'c2', name: 'Rent', kind: 'expense' },
  { id: 'c3', name: 'Salary', kind: 'income' },
]

describe('savingsRate', () => {
  it('returns the fraction saved', () => {
    expect(savingsRate(100000, 60000)).toBeCloseTo(0.4)
  })

  it('returns null when income is zero or negative', () => {
    expect(savingsRate(0, 5000)).toBeNull()
    expect(savingsRate(-100, 0)).toBeNull()
    expect(savingsRate(NaN, 0)).toBeNull()
  })

  it('can be negative when expenses exceed income', () => {
    expect(savingsRate(100, 150)).toBeCloseTo(-0.5)
  })
})

describe('cashFlowSummary', () => {
  it('sums income and expense, excludes transfers', () => {
    const txns = [
      txn({ id: 'i1', type: 'income', amount: 500000, categoryId: 'c3' }),
      txn({ id: 'e1', amount: 200000 }),
      txn({ id: 'e2', amount: 50000, categoryId: 'c2' }),
      txn({ id: 'x1', type: 'transfer', amount: 999999, toAccountId: 'a2' }),
    ]
    const r = cashFlowSummary(txns)
    expect(r.income).toBe(500000)
    expect(r.expense).toBe(250000)
    expect(r.net).toBe(250000)
    expect(r.savingsRate).toBeCloseTo(0.5)
  })

  it('respects inclusive date bounds', () => {
    const txns = [
      txn({ id: 'a', date: '2026-05-31', amount: 100 }),
      txn({ id: 'b', date: '2026-06-01', amount: 200 }),
      txn({ id: 'c', date: '2026-06-30', amount: 300 }),
      txn({ id: 'd', date: '2026-07-01', amount: 400 }),
    ]
    const r = cashFlowSummary(txns, { startDate: '2026-06-01', endDate: '2026-06-30' })
    expect(r.expense).toBe(500)
  })

  it('handles empty input and zero totals', () => {
    const r = cashFlowSummary([])
    expect(r).toEqual({ income: 0, expense: 0, net: 0, savingsRate: null })
    expect(cashFlowSummary(null)).toEqual(r)
  })

  it('handles very large amounts', () => {
    const big = 9007199254740991
    const r = cashFlowSummary([txn({ type: 'income', amount: big })])
    expect(r.income).toBe(big)
    expect(r.savingsRate).toBe(1)
  })
})

describe('cashFlowByCategory', () => {
  it('groups by category with names and kinds', () => {
    const txns = [
      txn({ id: '1', amount: 1000, categoryId: 'c1' }),
      txn({ id: '2', amount: 2000, categoryId: 'c1' }),
      txn({ id: '3', type: 'income', amount: 50000, categoryId: 'c3' }),
      txn({ id: '4', amount: 7000, categoryId: 'c2' }),
    ]
    const rows = cashFlowByCategory(txns, categories)
    expect(rows[0].categoryId).toBe('c3') // Salary 50000 is the largest movement
    const food = rows.find((r) => r.categoryId === 'c1')
    expect(food).toMatchObject({ name: 'Food', kind: 'expense', expense: 3000, net: -3000 })
    const salary = rows.find((r) => r.categoryId === 'c3')
    expect(salary).toMatchObject({ name: 'Salary', income: 50000, net: 50000 })
  })

  it('sorts by total movement descending', () => {
    const txns = [
      txn({ id: '1', amount: 100, categoryId: 'c1' }),
      txn({ id: '2', amount: 9000, categoryId: 'c2' }),
    ]
    const rows = cashFlowByCategory(txns, categories)
    expect(rows.map((r) => r.categoryId)).toEqual(['c2', 'c1'])
  })

  it('puts unknown/missing categories under Uncategorized', () => {
    const rows = cashFlowByCategory(
      [txn({ categoryId: 'nope' }), txn({ id: 't2', categoryId: undefined })],
      categories,
    )
    const uncategorized = rows.filter((r) => r.name === 'Uncategorized')
    expect(uncategorized).toHaveLength(2) // 'nope' and null are separate keys
    expect(uncategorized.reduce((s, r) => s + r.expense, 0)).toBe(20000)
  })

  it('excludes transfers and respects range', () => {
    const txns = [
      txn({ id: 'x', type: 'transfer', amount: 5000 }),
      txn({ id: 'o', date: '2025-01-01', amount: 1000 }),
      txn({ id: 'i', date: '2026-06-10', amount: 2000 }),
    ]
    const rows = cashFlowByCategory(txns, categories, {
      startDate: '2026-01-01',
      endDate: '2026-12-31',
    })
    expect(rows).toHaveLength(1)
    expect(rows[0].expense).toBe(2000)
  })

  it('handles empty input', () => {
    expect(cashFlowByCategory([], [])).toEqual([])
    expect(cashFlowByCategory(null, null)).toEqual([])
  })
})

describe('monthlySeries', () => {
  it('builds consecutive calendar months ending at latest transaction', () => {
    const txns = [
      txn({ id: '1', date: '2026-04-10', type: 'income', amount: 100000, categoryId: 'c3' }),
      txn({ id: '2', date: '2026-06-05', amount: 30000 }),
      txn({ id: '3', date: '2026-06-20', amount: 20000, categoryId: 'c2' }),
    ]
    const series = monthlySeries(txns, { months: 3 })
    expect(series.map((m) => m.month)).toEqual(['2026-04', '2026-05', '2026-06'])
    expect(series[0]).toMatchObject({ income: 100000, expense: 0, net: 100000 })
    expect(series[1]).toMatchObject({ income: 0, expense: 0, net: 0, savingsRate: null })
    expect(series[2]).toMatchObject({ income: 0, expense: 50000, net: -50000 })
    expect(series[2].startDate).toBe('2026-06-01')
    expect(series[2].endDate).toBe('2026-06-30')
  })

  it('honours an explicit endDate mid-month', () => {
    const series = monthlySeries([], { months: 2, endDate: '2026-03-15' })
    expect(series.map((m) => m.month)).toEqual(['2026-02', '2026-03'])
    expect(series[1].endDate).toBe('2026-03-31')
  })

  it('handles leap-year February', () => {
    const series = monthlySeries([], { months: 1, endDate: '2028-02-10' })
    expect(series[0].endDate).toBe('2028-02-29')
    const common = monthlySeries([], { months: 1, endDate: '2026-02-10' })
    expect(common[0].endDate).toBe('2026-02-28')
  })

  it('crosses year boundaries', () => {
    const series = monthlySeries([], { months: 3, endDate: '2026-01-20' })
    expect(series.map((m) => m.month)).toEqual(['2025-11', '2025-12', '2026-01'])
  })

  it('captures yearly billing in its own month only', () => {
    const txns = [txn({ id: 'y', date: '2025-12-01', amount: 120000, categoryId: 'c2' })]
    const series = monthlySeries(txns, { months: 13, endDate: '2026-12-31' })
    const dec = series.find((m) => m.month === '2025-12')
    const jan = series.find((m) => m.month === '2026-01')
    expect(dec.expense).toBe(120000)
    expect(jan.expense).toBe(0)
  })

  it('excludes transfers and out-of-range transactions', () => {
    const txns = [
      txn({ id: 'x', type: 'transfer', date: '2026-06-01', amount: 99999 }),
      txn({ id: 'o', date: '2020-01-01', amount: 777 }),
      txn({ id: 'i', date: '2026-06-01', amount: 1000 }),
    ]
    const series = monthlySeries(txns, { months: 1, endDate: '2026-06-15' })
    expect(series[0].expense).toBe(1000)
  })

  it('returns empty for no data and invalid months', () => {
    expect(monthlySeries([], {})).toEqual([])
    expect(monthlySeries([], { months: 0, endDate: '2026-01-01' })).toEqual([])
    expect(monthlySeries(null)).toEqual([])
  })
})
