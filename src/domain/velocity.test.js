import { describe, expect, it } from 'vitest'
import { estimatedAssetGrowthPaise, freedomClock, wealthVelocity } from './velocity.js'

const txn = (over = {}) => ({
  id: 't1',
  type: 'expense',
  amount: 30000,
  date: '2026-06-15',
  accountId: 'a1',
  ...over,
})

const asset = (over = {}) => ({
  id: 'as1',
  name: 'Flat',
  category: 'property',
  currentValue: 100000000,
  purchaseValue: 80000000,
  purchaseDate: '2020-01-01',
  valuations: [],
  ...over,
})

describe('estimatedAssetGrowthPaise', () => {
  it('annualises CAGR over the valuation window and applies to currentValue', () => {
    // 90 days ago value 80Cr? use small: 100 → 110 over 90 days ≈ +40.5%/yr
    const a = asset({
      currentValue: 10000000,
      valuations: [
        { date: '2026-03-20', value: 10000000 }, // ~93d before 06-20? within 90? 03-20→06-20 = 92d > 90 → excluded
        { date: '2026-03-25', value: 10000000 },
        { date: '2026-06-18', value: 11000000 },
      ],
    })
    const r = estimatedAssetGrowthPaise([a], { asOf: '2026-06-20' })
    // window: >= 2026-03-22 → first kept is 03-25 (10,000,000), last 06-18 (11,000,000)
    // span = 85 days; cagr = (1.1)^(365.25/85) − 1 ≈ 0.5467; annual ≈ 5,467,000
    expect(r.estimate).toBe(true)
    expect(r.assetsWithHistory).toBe(1)
    expect(r.annualPaise).toBeGreaterThan(5000000)
    expect(r.annualPaise).toBeLessThan(6000000)
  })

  it('returns zero with fewer than two in-window valuations', () => {
    const a = asset({ valuations: [{ date: '2026-06-01', value: 100 }] })
    expect(estimatedAssetGrowthPaise([a], { asOf: '2026-06-20' }).annualPaise).toBe(0)
    expect(estimatedAssetGrowthPaise([], { asOf: '2026-06-20' }).assetsWithHistory).toBe(0)
  })

  it('handles declining assets (negative growth)', () => {
    const a = asset({
      currentValue: 10000000,
      valuations: [
        { date: '2026-03-25', value: 10000000 },
        { date: '2026-06-18', value: 5000000 }, // halved
      ],
    })
    const r = estimatedAssetGrowthPaise([a], { asOf: '2026-06-20' })
    expect(r.annualPaise).toBeLessThan(0)
  })

  it('handles missing asOf and malformed data', () => {
    expect(estimatedAssetGrowthPaise([asset()], {}).annualPaise).toBe(0)
    expect(estimatedAssetGrowthPaise(null, { asOf: '2026-01-01' }).annualPaise).toBe(0)
  })
})

describe('wealthVelocity', () => {
  it('combines flow, interest and growth into per-unit rates', () => {
    const txns = [
      txn({ id: 'i', type: 'income', amount: 3000000, date: '2026-06-10' }), // 30k/day over 30d lookback? window 05-21→06-20
      txn({ id: 'e', amount: 1500000, date: '2026-06-12' }),
    ]
    const liabilities = [{ balance: 12000000, interestRate: 12 }] // monthly int 120000 → daily ≈ 394
    const assets = [
      asset({
        currentValue: 10000000,
        valuations: [
          { date: '2026-03-25', value: 10000000 },
          { date: '2026-06-18', value: 11000000 },
        ],
      }),
    ]
    const v = wealthVelocity({ transactions: txns, liabilities, assets, asOf: '2026-06-20' })
    // income/day = 3000000/30 = 100000; expense/day = 50000
    // interest/day = 120000*12/365.25 ≈ 3940.9
    // growth/day ≈ 5467000/365.25 ≈ 14968
    expect(v.components.incomePerDay).toBeCloseTo(100000)
    expect(v.components.expensePerDay).toBeCloseTo(50000)
    expect(v.components.interestPerDay).toBeCloseTo((120000 * 12) / 365.25)
    expect(v.perDay).toBeCloseTo(
      v.components.incomePerDay -
        v.components.expensePerDay -
        v.components.interestPerDay +
        v.components.assetGrowthPerDay,
    )
    expect(v.perHour).toBeCloseTo(v.perDay / 24)
    expect(v.perMinute).toBeCloseTo(v.perDay / 1440)
    expect(v.perMonth).toBeCloseTo(v.perDay * (365.25 / 12))
    expect(v.perYear).toBeCloseTo(v.perDay * 365.25)
    expect(v.assetGrowth.estimate).toBe(true)
  })

  it('handles empty inputs', () => {
    const v = wealthVelocity({ asOf: '2026-06-20' })
    expect(v.perDay).toBe(0)
    expect(v.assetGrowth.estimate).toBe(true)
    expect(wealthVelocity({}).perDay).toBe(0)
  })
})

describe('freedomClock', () => {
  it('computes months to target from monthly savings', () => {
    const r = freedomClock({
      targetAmount: 10000000,
      netWorth: 4000000,
      monthlySavings: 1000000,
      asOf: '2026-06-01',
    })
    expect(r.months).toBe(6)
    expect(r.targetDate).toBe('2026-12-01')
    expect(r.alreadyThere).toBe(false)
  })

  it('ceils partial months', () => {
    const r = freedomClock({
      targetAmount: 100,
      netWorth: 0,
      monthlySavings: 30,
      asOf: '2026-01-01',
    })
    expect(r.months).toBe(4) // ceil(100/30)=4
  })

  it('reports alreadyThere when net worth covers the target', () => {
    const r = freedomClock({
      targetAmount: 100,
      netWorth: 500,
      monthlySavings: 0,
      asOf: '2026-01-01',
    })
    expect(r.alreadyThere).toBe(true)
    expect(r.months).toBe(0)
  })

  it('returns null months when savings cannot close the gap', () => {
    const r = freedomClock({
      targetAmount: 100,
      netWorth: 0,
      monthlySavings: 0,
      asOf: '2026-01-01',
    })
    expect(r.months).toBeNull()
    expect(r.targetDate).toBeNull()
  })

  it('handles empty input', () => {
    const r = freedomClock({})
    expect(r.alreadyThere).toBe(true) // gap = max(0, 0-0) = 0
  })
})
