import { describe, expect, it } from 'vitest'
import {
  applyNotificationState,
  deriveNotifications,
  LARGE_TXN_DEFAULT_PAISE,
  visibleNotifications,
} from './notifications.js'

const ASOF = '2026-06-20'

const ctx = (over = {}) => ({
  asOf: ASOF,
  transactions: [],
  categories: [],
  budgets: [],
  goals: [],
  contributions: [],
  recurring: [],
  accounts: [],
  liabilities: [],
  holdings: [],
  assets: [],
  settings: {},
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

describe('budget notifications', () => {
  it('emits danger for over-budget and warning for near', () => {
    const budgets = [
      { id: 'b1', month: '2026-06', categoryId: 'c1', limit: 10000 },
      { id: 'b2', month: '2026-06', categoryId: 'c2', limit: 10000 },
    ]
    const out = deriveNotifications(
      ctx({
        budgets,
        transactions: [
          txn({ amount: 12000, categoryId: 'c1' }),
          txn({ id: 't2', amount: 9000, categoryId: 'c2' }),
        ],
      }),
    )
    const budgetItems = out.filter((n) => n.type === 'budget')
    expect(budgetItems).toHaveLength(2)
    expect(budgetItems.map((n) => n.id).sort()).toEqual([
      'budget-near-b2-2026-06',
      'budget-over-b1-2026-06',
    ])
  })
})

describe('payment notifications', () => {
  it('emits overdue and due-soon notices', () => {
    const recurring = [
      {
        id: 'r1',
        name: 'Rent',
        amount: 500000,
        billing: 'monthly',
        nextDueDate: '2026-06-10',
        active: true,
        history: [],
      },
      {
        id: 'r2',
        name: 'Gym',
        amount: 200000,
        billing: 'monthly',
        nextDueDate: '2026-06-22',
        active: true,
        history: [],
      },
    ]
    const out = deriveNotifications(ctx({ recurring }))
    const pays = out.filter((n) => n.type === 'payment')
    expect(pays.map((n) => n.id).sort()).toEqual([
      'payment-due-r2-2026-06-22',
      'payment-overdue-r1',
    ])
    expect(pays.find((n) => n.id === 'payment-overdue-r1').severity).toBe('danger')
  })
})

describe('goal notifications', () => {
  it('emits completed, behind and ahead notices', () => {
    const goals = [
      {
        id: 'g1',
        name: 'Done',
        targetAmount: 100000,
        targetDate: '2027-01-01',
        monthlyContribution: 0,
        createdAt: '2026-01-01T00:00:00Z',
      },
      {
        id: 'g2',
        name: 'Car',
        targetAmount: 9000000,
        targetDate: '2026-07-01',
        monthlyContribution: 1000,
        createdAt: '2026-01-01T00:00:00Z',
      },
      {
        id: 'g3',
        name: 'Trip',
        targetAmount: 100000,
        targetDate: '2027-12-31',
        monthlyContribution: 500000,
        createdAt: '2026-01-01T00:00:00Z',
      },
    ]
    const contribs = [{ id: 'c1', goalId: 'g1', amount: 100000, date: '2026-06-01' }]
    const out = deriveNotifications(ctx({ goals, contributions: contribs }))
    const goalsN = out.filter((n) => n.type === 'goal')
    expect(goalsN.map((n) => n.id).sort()).toEqual([
      'goal-ahead-g3',
      'goal-behind-g2',
      'goal-completed-g1',
    ])
    expect(goalsN.find((n) => n.id === 'goal-completed-g1').severity).toBe('success')
  })
})

describe('large transactions', () => {
  it('emits info for expenses above the default threshold in the window', () => {
    const txns = [
      txn({ id: 'big', amount: LARGE_TXN_DEFAULT_PAISE + 1, date: '2026-06-15' }),
      txn({ id: 'small', amount: LARGE_TXN_DEFAULT_PAISE - 1, date: '2026-06-15' }),
      txn({ id: 'old', amount: 99999999, date: '2026-01-01' }), // outside 30d window
      txn({ id: 'inc', type: 'income', amount: 99999999, date: '2026-06-15' }), // income excluded
    ]
    const out = deriveNotifications(ctx({ transactions: txns }))
    const large = out.filter((n) => n.type === 'large-transaction')
    expect(large).toHaveLength(1)
    expect(large[0].id).toBe('large-txn-big')
  })

  it('respects a custom settings threshold', () => {
    const txns = [txn({ id: 'mid', amount: 50000, date: '2026-06-15' })]
    const out = deriveNotifications(
      ctx({ transactions: txns, settings: { largeTransactionThreshold: 40000 } }),
    )
    expect(out.filter((n) => n.type === 'large-transaction')).toHaveLength(1)
    const out2 = deriveNotifications(
      ctx({ transactions: txns, settings: { largeTransactionThreshold: 60000 } }),
    )
    expect(out2.filter((n) => n.type === 'large-transaction')).toHaveLength(0)
  })
})

describe('unusual spending', () => {
  it('emits when a category jumps ≥30% and ≥₹100 vs last month', () => {
    const cats = [{ id: 'c1', name: 'Food', kind: 'expense' }]
    const txns = [
      txn({ id: 'a', amount: 20000, date: '2026-06-10', categoryId: 'c1' }),
      txn({ id: 'b', amount: 10000, date: '2026-05-10', categoryId: 'c1' }), // +100%
    ]
    const out = deriveNotifications(ctx({ transactions: txns, categories: cats }))
    const unusual = out.filter((n) => n.type === 'unusual-spending')
    expect(unusual).toHaveLength(1)
    expect(unusual[0].id).toBe('unusual-c1-2026-06')
  })

  it('does not fire below thresholds', () => {
    const cats = [{ id: 'c1', name: 'Food', kind: 'expense' }]
    const txns = [
      txn({ id: 'a', amount: 11000, date: '2026-06-10', categoryId: 'c1' }), // +10% < 30%
      txn({ id: 'b', amount: 10000, date: '2026-05-10', categoryId: 'c1' }),
    ]
    expect(
      deriveNotifications(ctx({ transactions: txns, categories: cats })).filter(
        (n) => n.type === 'unusual-spending',
      ),
    ).toHaveLength(0)
  })
})

describe('system notifications', () => {
  it('emits danger for negative account balances', () => {
    const accounts = [
      { id: 'a1', name: 'Overdraft', type: 'bank', openingBalance: 0, archived: false },
    ]
    const txns = [txn({ amount: 50000, date: '2026-06-10' })]
    const out = deriveNotifications(ctx({ accounts, transactions: txns }))
    const sys = out.filter((n) => n.type === 'system')
    expect(sys).toHaveLength(1)
    expect(sys[0].id).toBe('negative-balance-a1')
    expect(sys[0].severity).toBe('danger')
  })

  it('skips archived accounts and positive balances', () => {
    const accounts = [
      { id: 'a1', name: 'Old', type: 'bank', openingBalance: 0, archived: true },
      { id: 'a2', name: 'Fine', type: 'bank', openingBalance: 100000, archived: false },
    ]
    expect(deriveNotifications(ctx({ accounts })).filter((n) => n.type === 'system')).toHaveLength(
      0,
    )
  })
})

describe('feed ordering and stability', () => {
  it('sorts by severity then id and is deterministic', () => {
    const recurring = [
      {
        id: 'r1',
        name: 'Rent',
        amount: 500000,
        billing: 'monthly',
        nextDueDate: '2026-06-10',
        active: true,
        history: [],
      },
    ]
    const budgets = [{ id: 'b1', month: '2026-06', categoryId: 'c1', limit: 1000 }]
    const c = ctx({ recurring, budgets, transactions: [txn({ amount: 5000 })] })
    const a = deriveNotifications(c)
    const b = deriveNotifications(c)
    expect(a.map((n) => n.id)).toEqual(b.map((n) => n.id))
    const order = { danger: 0, warning: 1, info: 2, success: 3 }
    for (let i = 1; i < a.length; i += 1) {
      expect(order[a[i].severity]).toBeGreaterThanOrEqual(order[a[i - 1].severity])
    }
    // every item has the contract shape
    for (const n of a) {
      expect(n).toMatchObject({
        id: expect.any(String),
        type: expect.any(String),
        severity: expect.any(String),
        title: expect.any(String),
        body: expect.any(String),
        date: expect.any(String),
      })
    }
  })

  it('ids are stable across asOf-independent sources', () => {
    const budgets = [{ id: 'b1', month: '2026-06', categoryId: 'c1', limit: 1000 }]
    const txns = [txn({ amount: 5000 })]
    const ids1 = deriveNotifications(ctx({ budgets, transactions: txns })).map((n) => n.id)
    const ids2 = deriveNotifications(ctx({ budgets, transactions: txns, asOf: '2026-06-21' })).map(
      (n) => n.id,
    )
    // month-scoped ids may differ only if month changed — same month here
    expect(ids1).toEqual(ids2)
  })
})

describe('state merge', () => {
  it('applyNotificationState annotates read/dismissed; visibleNotifications filters', () => {
    const feed = deriveNotifications(
      ctx({
        budgets: [{ id: 'b1', month: '2026-06', categoryId: 'c1', limit: 1000 }],
        transactions: [txn({ amount: 5000 })],
      }),
    )
    const first = feed[0]
    const states = [{ id: first.id, read: true, dismissed: true }]
    const merged = applyNotificationState(feed, states)
    expect(merged.find((n) => n.id === first.id)).toMatchObject({ read: true, dismissed: true })
    expect(merged.filter((n) => n.id !== first.id).every((n) => n.read === false)).toBe(true)
    expect(visibleNotifications(feed, states).find((n) => n.id === first.id)).toBeUndefined()
  })

  it('handles empty input', () => {
    expect(deriveNotifications()).toEqual([])
    expect(deriveNotifications(null)).toEqual([])
    expect(applyNotificationState(null, null)).toEqual([])
    expect(visibleNotifications()).toEqual([])
  })
})
