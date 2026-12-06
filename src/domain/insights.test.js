import { describe, expect, it } from 'vitest'
import {
  deriveInsights,
  INSIGHT_RULES,
  ruleBestMonth,
  ruleBudgets,
  ruleCategoryUp,
  ruleGoals,
  ruleIdleCash,
  ruleInvestmentConcentration,
  rulePaymentsDue,
  ruleSubscriptionTotal,
} from './insights.js'

const ASOF = '2026-06-20'

const ctx = (over = {}) => ({
  asOf: ASOF,
  transactions: [],
  categories: [],
  budgets: [],
  goals: [],
  contributions: [],
  recurring: [],
  holdings: [],
  assets: [],
  accounts: [],
  liabilities: [],
  ...over,
})

const txn = (over = {}) => ({
  id: 't1',
  type: 'expense',
  amount: 10000,
  date: '2026-06-10',
  accountId: 'a1',
  categoryId: 'c1',
  ...over,
})

describe('ruleCategoryUp', () => {
  const cats = [{ id: 'c1', name: 'Food', kind: 'expense' }]

  it('fires when spend is up ≥20% and ≥₹50 vs last month', () => {
    const txns = [
      txn({ id: 'a', amount: 30000, date: '2026-06-10' }),
      txn({ id: 'b', amount: 20000, date: '2026-05-10' }), // +50%, delta ₹100 ≥ ₹50
    ]
    const out = ruleCategoryUp(ctx({ transactions: txns, categories: cats }))
    expect(out).toHaveLength(1)
    expect(out[0].id).toBe('category-up-c1-2026-06')
    expect(out[0].severity).toBe('warning')
    expect(out[0].metric.value).toBeCloseTo(0.5)
  })

  it('does not fire below thresholds or without prior-month data', () => {
    const small = [
      txn({ amount: 6000, date: '2026-06-10' }),
      txn({ id: 'b', amount: 5000, date: '2026-05-10' }),
    ]
    // delta 1000 paise = ₹10 < ₹50 floor
    expect(ruleCategoryUp(ctx({ transactions: small, categories: cats }))).toEqual([])
    const noPrev = [txn({ amount: 999999, date: '2026-06-10' })]
    expect(ruleCategoryUp(ctx({ transactions: noPrev, categories: cats }))).toEqual([])
  })

  it('handles empty input', () => {
    expect(ruleCategoryUp(ctx())).toEqual([])
  })
})

describe('ruleBudgets', () => {
  it('fires danger for over and warning for near budgets', () => {
    const budgets = [
      { id: 'b1', month: '2026-06', categoryId: 'c1', limit: 10000 },
      { id: 'b2', month: '2026-06', categoryId: 'c2', limit: 10000 },
    ]
    const txns = [
      txn({ amount: 12000, categoryId: 'c1' }), // 120% → over
      txn({ id: 't2', amount: 9000, categoryId: 'c2' }), // 90% → near
    ]
    const out = ruleBudgets(ctx({ budgets, transactions: txns }))
    expect(out.map((i) => i.severity).sort()).toEqual(['danger', 'warning'])
    expect(out.find((i) => i.severity === 'danger').id).toBe('budget-over-b1-2026-06')
  })

  it('returns empty when all budgets ok', () => {
    const budgets = [{ id: 'b1', month: '2026-06', categoryId: 'c1', limit: 100000 }]
    expect(ruleBudgets(ctx({ budgets, transactions: [txn()] }))).toEqual([])
  })
})

describe('ruleSubscriptionTotal', () => {
  it('fires when recurring costs exceed 20% of avg income', () => {
    const recurring = [
      {
        id: 'r1',
        name: 'Net',
        amount: 2000000,
        billing: 'monthly',
        nextDueDate: '2026-07-01',
        active: true,
        history: [],
      },
    ]
    const txns = [
      txn({ id: 'i1', type: 'income', amount: 5000000, date: '2026-06-05', categoryId: 'c3' }),
      txn({ id: 'i2', type: 'income', amount: 5000000, date: '2026-05-05', categoryId: 'c3' }),
      txn({ id: 'i3', type: 'income', amount: 5000000, date: '2026-04-05', categoryId: 'c3' }),
    ]
    const out = ruleSubscriptionTotal(ctx({ recurring, transactions: txns }))
    // avg income 50L/mo; recurring 20L = 40% > 20%
    expect(out).not.toBeNull()
    expect(out.id).toBe('subscriptions-high-2026-06')
  })

  it('returns null below threshold or without income', () => {
    const recurring = [
      {
        id: 'r1',
        amount: 100000,
        billing: 'monthly',
        nextDueDate: '2026-07-01',
        active: true,
        history: [],
      },
    ]
    expect(ruleSubscriptionTotal(ctx({ recurring }))).toBeNull()
    expect(ruleSubscriptionTotal(ctx())).toBeNull()
  })
})

describe('ruleIdleCash', () => {
  const accounts = [
    { id: 'a1', name: 'HDFC', type: 'bank', openingBalance: 0, archived: false },
    { id: 'a2', name: 'Cash', type: 'cash', openingBalance: 0, archived: false },
  ]

  it('fires when liquid cash exceeds 6 months of expenses', () => {
    const txns = [
      // expenses ~100000/mo for 3 months
      txn({ id: 'e1', amount: 100000, date: '2026-06-05' }),
      txn({ id: 'e2', amount: 100000, date: '2026-05-05' }),
      txn({ id: 'e3', amount: 100000, date: '2026-04-05' }),
      // income to make balances positive: opening covers it via openingBalance instead
    ]
    const rich = accounts.map((a) => ({ ...a, openingBalance: 10000000 }))
    const out = ruleIdleCash(ctx({ accounts: rich, transactions: txns }))
    // liquid ≈ 2Cr (minus expenses), buffer = 6×100000=600000 → idle huge
    expect(out).not.toBeNull()
    expect(out.id).toBe('idle-cash')
    expect(out.metric.value).toBeGreaterThan(0)
  })

  it('returns null when expenses are zero or cash is low', () => {
    expect(ruleIdleCash(ctx({ accounts }))).toBeNull()
    const poor = accounts.map((a) => ({ ...a, openingBalance: 1000 }))
    const txns = [txn({ amount: 500000, date: '2026-06-05' })]
    expect(ruleIdleCash(ctx({ accounts: poor, transactions: txns }))).toBeNull()
  })
})

describe('ruleGoals', () => {
  it('fires warning for behind and info for ahead goals', () => {
    const goals = [
      {
        id: 'g1',
        name: 'Car',
        targetAmount: 800000,
        targetDate: '2026-08-01',
        monthlyContribution: 10000,
        createdAt: '2026-01-01T00:00:00Z',
      },
      {
        id: 'g2',
        name: 'Trip',
        targetAmount: 100000,
        targetDate: '2027-12-31',
        monthlyContribution: 500000,
        createdAt: '2026-01-01T00:00:00Z',
      },
    ]
    const out = ruleGoals(ctx({ goals }))
    const behind = out.find((i) => i.id === 'goal-behind-g1')
    const ahead = out.find((i) => i.id === 'goal-ahead-g2')
    expect(behind?.severity).toBe('warning')
    expect(ahead?.severity).toBe('info')
    // on-track goals produce nothing
    expect(out.every((i) => i.id.startsWith('goal-'))).toBe(true)
  })
})

describe('rulePaymentsDue', () => {
  it('fires danger for overdue and warning for due-soon', () => {
    const recurring = [
      {
        id: 'r1',
        name: 'Rent',
        amount: 500000,
        billing: 'monthly',
        nextDueDate: '2026-06-10',
        active: true,
        history: [],
      }, // overdue
      {
        id: 'r2',
        name: 'Gym',
        amount: 200000,
        billing: 'monthly',
        nextDueDate: '2026-06-22',
        active: true,
        history: [],
      }, // due in 2d
      {
        id: 'r3',
        name: 'Far',
        amount: 100,
        billing: 'monthly',
        nextDueDate: '2026-08-01',
        active: true,
        history: [],
      },
    ]
    const out = rulePaymentsDue(ctx({ recurring }))
    expect(out.map((i) => i.id).sort()).toEqual(['payment-due-r2-2026-06-22', 'payment-overdue-r1'])
    expect(out.find((i) => i.id === 'payment-overdue-r1').severity).toBe('danger')
  })

  it('returns empty without recurring data', () => {
    expect(rulePaymentsDue(ctx())).toEqual([])
  })
})

describe('ruleBestMonth', () => {
  it('picks the highest-net month', () => {
    const txns = [
      txn({ id: 'i1', type: 'income', amount: 1000000, date: '2026-06-05' }),
      txn({ id: 'i2', type: 'income', amount: 500000, date: '2026-05-05' }),
      txn({ id: 'e1', amount: 200000, date: '2026-06-10' }),
    ]
    const out = ruleBestMonth(ctx({ transactions: txns }))
    expect(out.id).toBe('best-month-2026-06')
    expect(out.metric.value).toBe(800000)
  })

  it('returns null when no positive month exists', () => {
    expect(ruleBestMonth(ctx())).toBeNull()
    expect(ruleBestMonth(ctx({ transactions: [txn()] }))).toBeNull()
  })
})

describe('ruleInvestmentConcentration', () => {
  it('fires when one class exceeds 60%', () => {
    const holdings = [
      { id: 'h1', assetClass: 'equity', quantity: 10, avgPrice: 100000, currentPrice: 100000 }, // 1,000,000 = 91%
      { id: 'h2', assetClass: 'gold', quantity: 1, avgPrice: 100000, currentPrice: 100000 }, // 100,000
    ]
    const out = ruleInvestmentConcentration(ctx({ holdings }))
    expect(out.id).toBe('concentration-equity')
    expect(out.severity).toBe('warning')
  })

  it('returns null for balanced or empty portfolios', () => {
    const balanced = [
      { id: 'h1', assetClass: 'equity', quantity: 5, avgPrice: 100000, currentPrice: 100000 },
      { id: 'h2', assetClass: 'gold', quantity: 5, avgPrice: 100000, currentPrice: 100000 },
    ]
    expect(ruleInvestmentConcentration(ctx({ holdings: balanced }))).toBeNull()
    expect(ruleInvestmentConcentration(ctx())).toBeNull()
  })
})

describe('deriveInsights', () => {
  it('runs all rules and sorts by severity then id', () => {
    const out = deriveInsights(
      ctx({
        budgets: [{ id: 'b1', month: '2026-06', categoryId: 'c1', limit: 1000 }],
        transactions: [txn({ amount: 5000 })],
      }),
    )
    expect(out.length).toBeGreaterThan(0)
    const sevs = out.map((i) => i.severity)
    const order = { danger: 0, warning: 1, info: 2 }
    for (let i = 1; i < sevs.length; i += 1) {
      expect(order[sevs[i]]).toBeGreaterThanOrEqual(order[sevs[i - 1]])
    }
    // every insight has the full contract shape
    for (const i of out) {
      expect(i).toMatchObject({
        id: expect.any(String),
        section: expect.any(String),
        severity: expect.any(String),
        title: expect.any(String),
        explanation: expect.any(String),
        metric: expect.any(Object),
        why: expect.any(String),
        action: { label: expect.any(String), to: expect.any(String) },
      })
    }
  })

  it('excludes dismissed ids and is deterministic', () => {
    const c = ctx({
      budgets: [{ id: 'b1', month: '2026-06', categoryId: 'c1', limit: 1000 }],
      transactions: [txn({ amount: 5000 })],
    })
    const all = deriveInsights(c)
    const first = all[0]
    const filtered = deriveInsights(c, { dismissedIds: [first.id] })
    expect(filtered.find((i) => i.id === first.id)).toBeUndefined()
    expect(deriveInsights(c).map((i) => i.id)).toEqual(all.map((i) => i.id))
    expect(INSIGHT_RULES.length).toBe(8)
  })
})
