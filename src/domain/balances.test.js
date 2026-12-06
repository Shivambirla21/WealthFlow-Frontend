import { describe, expect, it } from 'vitest'
import {
  accountBalancePaise,
  accountBalances,
  accountHasTransactions,
  periodTotals,
  shouldArchiveAccount,
} from './balances.js'

const acc = (id, openingBalance = 0) => ({ id, openingBalance })
const txn = (over) => ({
  id: 't',
  type: 'expense',
  amount: 100,
  date: '2026-12-01',
  accountId: 'a1',
  ...over,
})

describe('accountBalancePaise', () => {
  it('returns opening balance with no transactions', () => {
    expect(accountBalancePaise(acc('a1', 5000), [])).toBe(5000)
  })

  it('adds income and subtracts expense', () => {
    const txns = [txn({ type: 'income', amount: 1000 }), txn({ type: 'expense', amount: 300 })]
    expect(accountBalancePaise(acc('a1', 500), txns)).toBe(1200)
  })

  it('transfer decreases source and increases destination', () => {
    const txns = [txn({ type: 'transfer', amount: 400, accountId: 'a1', toAccountId: 'a2' })]
    expect(accountBalancePaise(acc('a1', 1000), txns)).toBe(600)
    expect(accountBalancePaise(acc('a2', 0), txns)).toBe(400)
  })

  it('ignores transactions for other accounts', () => {
    const txns = [txn({ accountId: 'other', type: 'income', amount: 999 })]
    expect(accountBalancePaise(acc('a1', 100), txns)).toBe(100)
  })

  it('allows negative balances', () => {
    const txns = [txn({ type: 'expense', amount: 5000 })]
    expect(accountBalancePaise(acc('a1', 100), txns)).toBe(-4900)
  })
})

describe('accountBalances', () => {
  it('maps every account to its balance', () => {
    const accounts = [acc('a1', 100), acc('a2', 200)]
    const txns = [txn({ type: 'income', amount: 50, accountId: 'a2' })]
    const map = accountBalances(accounts, txns)
    expect(map.get('a1')).toBe(100)
    expect(map.get('a2')).toBe(250)
  })
})

describe('periodTotals', () => {
  const txns = [
    txn({ id: '1', type: 'income', amount: 1000, date: '2026-12-01' }),
    txn({ id: '2', type: 'expense', amount: 300, date: '2026-12-15' }),
    txn({ id: '3', type: 'transfer', amount: 500, date: '2026-12-10', toAccountId: 'a2' }),
    txn({ id: '4', type: 'income', amount: 700, date: '2026-11-30' }),
  ]

  it('sums income and expense, excluding transfers', () => {
    const { income, expense } = periodTotals(txns)
    expect(income).toBe(1700)
    expect(expense).toBe(300)
  })

  it('filters by ISO date range inclusively', () => {
    const { income, expense } = periodTotals(txns, {
      startDate: '2026-12-01',
      endDate: '2026-12-31',
    })
    expect(income).toBe(1000)
    expect(expense).toBe(300)
  })

  it('handles empty data', () => {
    expect(periodTotals([])).toEqual({ income: 0, expense: 0 })
  })
})

describe('archive rules', () => {
  it('account with transactions should archive', () => {
    expect(shouldArchiveAccount('a1', [txn({})])).toBe(true)
    expect(accountHasTransactions('a1', [txn({ toAccountId: 'a1', type: 'transfer' })])).toBe(true)
  })

  it('account without transactions can be deleted', () => {
    expect(shouldArchiveAccount('a1', [txn({ accountId: 'a2' })])).toBe(false)
    expect(shouldArchiveAccount('a1', [])).toBe(false)
  })
})
