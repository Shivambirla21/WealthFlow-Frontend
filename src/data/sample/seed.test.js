import { describe, expect, it } from 'vitest'
import { buildSampleData } from './seed.js'
import {
  accountSchema,
  assetSchema,
  budgetSchema,
  categorySchema,
  contributionSchema,
  goalSchema,
  holdingSchema,
  liabilitySchema,
  recurringSchema,
  transactionSchema,
} from '../../domain/schemas/index.js'
import { today, setClockForTests } from '../../utils/clock.js'

const SCHEMAS = {
  categories: categorySchema,
  accounts: accountSchema,
  transactions: transactionSchema,
  budgets: budgetSchema,
  goals: goalSchema,
  contributions: contributionSchema,
  assets: assetSchema,
  liabilities: liabilitySchema,
  holdings: holdingSchema,
  recurring: recurringSchema,
}

describe('buildSampleData', () => {
  it('produces schema-valid entities for every collection', () => {
    const data = buildSampleData()
    for (const [key, schema] of Object.entries(SCHEMAS)) {
      expect(data[key].length, key).toBeGreaterThan(0)
      for (const item of data[key]) {
        const result = schema.safeParse(item)
        expect(result.success, `${key}: ${JSON.stringify(result.error?.issues?.[0])}`).toBe(true)
      }
    }
  })

  it('is deterministic across calls', () => {
    const strip = (items) =>
      items.map((item) => {
        const copy = { ...item }
        delete copy.id
        delete copy.createdAt
        delete copy.priceUpdatedAt
        return copy
      })
    const a = buildSampleData()
    const b = buildSampleData()
    expect(strip(a.transactions)).toEqual(strip(b.transactions))
    expect(strip(a.accounts)).toEqual(strip(b.accounts))
  })

  it('keeps transaction dates relative to today and in the past', () => {
    const data = buildSampleData()
    const t = today()
    for (const txn of data.transactions) {
      expect(txn.date <= t, txn.date).toBe(true)
      expect(txn.date >= '2020-01-01').toBe(true)
    }
    // Salary credits exist for recent months.
    const salaryCount = data.transactions.filter((x) => x.categoryId === 'cat-salary').length
    expect(salaryCount).toBeGreaterThanOrEqual(3)
  })

  it('stores money as integer paise', () => {
    const data = buildSampleData()
    for (const txn of data.transactions) {
      expect(Number.isInteger(txn.amount)).toBe(true)
      expect(txn.amount).toBeGreaterThan(0)
    }
    for (const acc of data.accounts) {
      expect(Number.isInteger(acc.openingBalance)).toBe(true)
    }
  })

  it('budgets target the current month', () => {
    const data = buildSampleData()
    const month = today().slice(0, 7)
    for (const b of data.budgets) expect(b.month).toBe(month)
  })

  it('respects a mocked clock', () => {
    setClockForTests(new Date('2030-06-15T10:00:00'))
    const data = buildSampleData()
    expect(data.transactions.every((t) => t.date <= '2030-06-15')).toBe(true)
    expect(data.budgets[0].month).toBe('2030-06')
    setClockForTests(null)
  })
})
