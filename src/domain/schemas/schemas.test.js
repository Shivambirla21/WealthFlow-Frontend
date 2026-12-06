import { describe, expect, it } from 'vitest'
import {
  accountSchema,
  assetSchema,
  budgetSchema,
  categorySchema,
  contributionSchema,
  goalSchema,
  holdingSchema,
  insightStateSchema,
  liabilitySchema,
  monthKeySchema,
  notificationStateSchema,
  paiseSchema,
  recurringSchema,
  settingsSchema,
  snapshotSchema,
  transactionSchema,
} from './index.js'

const validAccount = {
  id: 'acc-1',
  name: 'HDFC Savings',
  institution: 'HDFC Bank',
  type: 'bank',
  openingBalance: 12500000,
  currency: 'INR',
  archived: false,
  createdAt: '2026-01-15T10:30:00.000Z',
}

const validTransaction = {
  id: 'txn-1',
  type: 'expense',
  amount: 45000,
  date: '2026-12-03',
  accountId: 'acc-1',
  categoryId: 'cat-1',
  merchant: 'Swiggy',
  notes: 'Lunch',
  createdAt: '2026-12-03T08:00:00.000Z',
}

describe('schema primitives', () => {
  it('accepts integer paise and rejects floats', () => {
    expect(paiseSchema.safeParse(12345).success).toBe(true)
    expect(paiseSchema.safeParse(-500).success).toBe(true)
    expect(paiseSchema.safeParse(12.34).success).toBe(false)
  })

  it('accepts YYYY-MM-DD dates and rejects other formats', () => {
    expect(transactionSchema.shape.date.safeParse('2026-12-03').success).toBe(true)
    expect(transactionSchema.shape.date.safeParse('03/12/2026').success).toBe(false)
    expect(transactionSchema.shape.date.safeParse('2026-12-3').success).toBe(false)
  })

  it('validates month keys', () => {
    expect(monthKeySchema.safeParse('2026-12').success).toBe(true)
    expect(monthKeySchema.safeParse('2026-13').success).toBe(false)
    expect(monthKeySchema.safeParse('Dec 2026').success).toBe(false)
  })
})

describe('entity schemas', () => {
  it('account: valid passes, bad enum and float balance fail', () => {
    expect(accountSchema.safeParse(validAccount).success).toBe(true)
    expect(accountSchema.safeParse({ ...validAccount, type: 'crypto' }).success).toBe(false)
    expect(accountSchema.safeParse({ ...validAccount, openingBalance: 1.5 }).success).toBe(false)
    expect(accountSchema.safeParse({ ...validAccount, createdAt: 'yesterday' }).success).toBe(false)
  })

  it('category: requires kind income|expense', () => {
    const cat = { id: 'c1', name: 'Food', kind: 'expense', archived: false }
    expect(categorySchema.safeParse(cat).success).toBe(true)
    expect(categorySchema.safeParse({ ...cat, kind: 'transfer' }).success).toBe(false)
  })

  it('transaction: amount must be positive integer paise', () => {
    expect(transactionSchema.safeParse(validTransaction).success).toBe(true)
    expect(transactionSchema.safeParse({ ...validTransaction, amount: 0 }).success).toBe(false)
    expect(transactionSchema.safeParse({ ...validTransaction, amount: -100 }).success).toBe(false)
    expect(transactionSchema.safeParse({ ...validTransaction, amount: 10.5 }).success).toBe(false)
    expect(transactionSchema.safeParse({ ...validTransaction, type: 'swap' }).success).toBe(false)
  })

  it('budget: month must be YYYY-MM', () => {
    const b = { id: 'b1', month: '2026-12', categoryId: 'cat-1', limit: 2000000 }
    expect(budgetSchema.safeParse(b).success).toBe(true)
    expect(budgetSchema.safeParse({ ...b, month: '2026-12-01' }).success).toBe(false)
  })

  it('goal and contribution', () => {
    const goal = {
      id: 'g1',
      name: 'Emergency fund',
      targetAmount: 6000000,
      targetDate: '2027-12-31',
      monthlyContribution: 500000,
      createdAt: '2026-01-01T00:00:00.000Z',
    }
    expect(goalSchema.safeParse(goal).success).toBe(true)
    expect(goalSchema.safeParse({ ...goal, targetDate: '31-12-2027' }).success).toBe(false)
    const c = { id: 'c1', goalId: 'g1', amount: 500000, date: '2026-12-01' }
    expect(contributionSchema.safeParse(c).success).toBe(true)
    expect(contributionSchema.safeParse({ ...c, amount: 0 }).success).toBe(false)
  })

  it('asset: valuations array shape enforced', () => {
    const a = {
      id: 'a1',
      name: 'Flat',
      category: 'property',
      currentValue: 80000000,
      purchaseValue: 60000000,
      purchaseDate: '2020-05-10',
      valuations: [{ date: '2026-01-01', value: 78000000 }],
    }
    expect(assetSchema.safeParse(a).success).toBe(true)
    expect(assetSchema.safeParse({ ...a, category: 'boat' }).success).toBe(false)
    expect(assetSchema.safeParse({ ...a, valuations: [{ date: 'bad', value: 1 }] }).success).toBe(
      false,
    )
  })

  it('liability: dueDay bounded, creditLimit optional', () => {
    const l = {
      id: 'l1',
      name: 'Home loan',
      kind: 'home',
      originalAmount: 500000000,
      balance: 420000000,
      interestRate: 8.5,
      minPayment: 4500000,
      dueDay: 5,
      startDate: '2021-03-01',
    }
    expect(liabilitySchema.safeParse(l).success).toBe(true)
    expect(liabilitySchema.safeParse({ ...l, dueDay: 32 }).success).toBe(false)
    expect(liabilitySchema.safeParse({ ...l, creditLimit: 500000 }).success).toBe(true)
  })

  it('holding, recurring, snapshot, state schemas', () => {
    const h = {
      id: 'h1',
      name: 'HDFC Top 100',
      assetClass: 'mutual-fund',
      quantity: 120.5,
      avgPrice: 850000,
      currentPrice: 920000,
      priceUpdatedAt: '2026-12-05T15:30:00.000Z',
    }
    expect(holdingSchema.safeParse(h).success).toBe(true)
    expect(holdingSchema.safeParse({ ...h, assetClass: 'forex' }).success).toBe(false)

    const r = {
      id: 'r1',
      name: 'Netflix',
      amount: 64900,
      billing: 'monthly',
      nextDueDate: '2026-12-15',
      variable: false,
      active: true,
      history: [{ date: '2026-11-15', amount: 64900 }],
    }
    expect(recurringSchema.safeParse(r).success).toBe(true)
    expect(recurringSchema.safeParse({ ...r, billing: 'daily' }).success).toBe(false)

    expect(
      snapshotSchema.safeParse({ date: '2026-12-06', assets: 1, liabilities: 2, netWorth: -1 })
        .success,
    ).toBe(true)
    expect(
      snapshotSchema.safeParse({ date: '2026-12-06', assets: 1.5, liabilities: 0, netWorth: 1 })
        .success,
    ).toBe(false)

    expect(
      notificationStateSchema.safeParse({ id: 'n1', read: true, dismissed: false }).success,
    ).toBe(true)
    expect(insightStateSchema.safeParse({ id: 'i1', dismissed: true }).success).toBe(true)
  })

  it('settings: full shape with defaults documented', () => {
    const s = {
      currency: 'INR',
      grouping: 'indian',
      weekStart: 1,
      fyStart: 4,
      theme: 'dark',
      density: 'comfortable',
      hideBalances: false,
      onboardingDone: true,
    }
    expect(settingsSchema.safeParse(s).success).toBe(true)
    expect(settingsSchema.safeParse({ ...s, theme: 'sepia' }).success).toBe(false)
    expect(settingsSchema.safeParse({ ...s, weekStart: 7 }).success).toBe(false)
  })
})
