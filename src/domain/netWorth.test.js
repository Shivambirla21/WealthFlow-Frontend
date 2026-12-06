import { describe, expect, it } from 'vitest'
import {
  accountsTotalValue,
  assetTotal,
  computeNetWorth,
  holdingsTotalValue,
  liabilityTotal,
  netWorthChange,
  snapshotHistory,
  snapshotValueAtOrAfter,
  snapshotValueAtOrBefore,
} from './netWorth.js'

describe('computeNetWorth', () => {
  it('returns zeros for empty data', () => {
    expect(computeNetWorth()).toEqual({ assets: 0, liabilities: 0, netWorth: 0 })
  })

  it('sums assets, account balances and holdings minus liabilities', () => {
    const result = computeNetWorth({
      accounts: [{ id: 'a1', openingBalance: 100000 }],
      transactions: [
        { id: 't1', type: 'income', amount: 50000, accountId: 'a1' },
        { id: 't2', type: 'expense', amount: 20000, accountId: 'a1' },
      ],
      assets: [{ id: 'as1', currentValue: 800000 }],
      liabilities: [{ id: 'l1', balance: 300000 }],
      holdings: [{ id: 'h1', quantity: 2, currentPrice: 150000 }],
    })
    // accounts: 100000 + 50000 - 20000 = 130000
    // assets side: 800000 + 130000 + 300000 = 1230000
    expect(result).toEqual({ assets: 1230000, liabilities: 300000, netWorth: 930000 })
  })

  it('handles negative net worth', () => {
    const result = computeNetWorth({
      liabilities: [{ id: 'l1', balance: 500000 }],
    })
    expect(result.netWorth).toBe(-500000)
  })

  it('rounds fractional holding value to paise', () => {
    const result = computeNetWorth({
      holdings: [{ id: 'h1', quantity: 1.5, currentPrice: 100001 }],
    })
    expect(result.assets).toBe(150002) // 150001.5 → 150002
  })
})

describe('totals helpers', () => {
  it('handle empty and missing fields', () => {
    expect(assetTotal([])).toBe(0)
    expect(liabilityTotal([{}])).toBe(0)
    expect(holdingsTotalValue([{ quantity: 2 }])).toBe(0)
    expect(accountsTotalValue([], [])).toBe(0)
  })

  it('sum large amounts without float drift', () => {
    const big = 9007199254740991 // near MAX_SAFE_INTEGER
    expect(assetTotal([{ currentValue: big }, { currentValue: 1 }])).toBe(big + 1)
  })
})

describe('snapshotHistory', () => {
  const snaps = [
    { date: '2026-12-03', assets: 30, liabilities: 10, netWorth: 20 },
    { date: '2026-12-01', assets: 10, liabilities: 5, netWorth: 5 },
    { date: '2026-12-02', assets: 20, liabilities: 8, netWorth: 12 },
  ]

  it('sorts ascending by date regardless of input order', () => {
    expect(snapshotHistory(snaps).map((s) => s.date)).toEqual([
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
    ])
  })

  it('drops malformed entries and defaults missing fields', () => {
    const history = snapshotHistory([{ date: '2026-12-01' }, null, { foo: 1 }])
    expect(history).toEqual([{ date: '2026-12-01', assets: 0, liabilities: 0, netWorth: 0 }])
  })

  it('handles empty input', () => {
    expect(snapshotHistory()).toEqual([])
    expect(snapshotHistory(null)).toEqual([])
  })
})

describe('boundary lookups', () => {
  const history = snapshotHistory([
    { date: '2026-12-01', netWorth: 100 },
    { date: '2026-12-05', netWorth: 200 },
    { date: '2026-12-10', netWorth: 300 },
  ])

  it('atOrBefore finds the latest snapshot on or before the date', () => {
    expect(snapshotValueAtOrBefore(history, '2026-12-07')?.netWorth).toBe(200)
    expect(snapshotValueAtOrBefore(history, '2026-12-01')?.netWorth).toBe(100)
    expect(snapshotValueAtOrBefore(history, '2026-11-30')).toBeNull()
  })

  it('atOrAfter finds the earliest snapshot on or after the date', () => {
    expect(snapshotValueAtOrAfter(history, '2026-12-07')?.netWorth).toBe(300)
    expect(snapshotValueAtOrAfter(history, '2026-12-10')?.netWorth).toBe(300)
    expect(snapshotValueAtOrAfter(history, '2026-12-11')).toBeNull()
  })
})

describe('netWorthChange', () => {
  const snaps = [
    { date: '2026-11-01', assets: 90, liabilities: 10, netWorth: 80 },
    { date: '2026-12-01', assets: 100, liabilities: 10, netWorth: 90 },
    { date: '2026-12-15', assets: 120, liabilities: 20, netWorth: 100 },
  ]

  it('computes change and percent between period boundaries', () => {
    const r = netWorthChange(snaps, { startDate: '2026-11-15', endDate: '2026-12-20' })
    // start → 2026-11-01 (80), end → 2026-12-15 (100)
    expect(r.startNetWorth).toBe(80)
    expect(r.endNetWorth).toBe(100)
    expect(r.change).toBe(20)
    expect(r.changePercent).toBeCloseTo(0.25)
  })

  it('uses nearest snapshot inside the range', () => {
    const r = netWorthChange(snaps, { startDate: '2026-12-01', endDate: '2026-12-10' })
    expect(r.startDate).toBe('2026-12-01')
    // Latest snapshot ≤ 2026-12-10 is 2026-12-01 (12-15 is after).
    expect(r.endDate).toBe('2026-12-01')
    expect(r.change).toBe(0)
  })

  it('returns null for empty data or missing dates', () => {
    expect(netWorthChange([], { startDate: 'a', endDate: 'b' })).toBeNull()
    expect(netWorthChange(snaps, {})).toBeNull()
    expect(netWorthChange(snaps, { startDate: '2026-01-01' })).toBeNull()
  })

  it('returns null percent when start net worth is zero', () => {
    const zero = [
      { date: '2026-01-01', netWorth: 0 },
      { date: '2026-02-01', netWorth: 50 },
    ]
    const r = netWorthChange(zero, { startDate: '2026-01-01', endDate: '2026-02-01' })
    expect(r.change).toBe(50)
    expect(r.changePercent).toBeNull()
  })

  it('handles negative net worth change', () => {
    const r = netWorthChange(snaps, { startDate: '2026-12-15', endDate: '2026-12-20' })
    expect(r.change).toBe(0)
    const down = [
      { date: '2026-01-01', netWorth: 100 },
      { date: '2026-02-01', netWorth: 60 },
    ]
    const d = netWorthChange(down, { startDate: '2026-01-01', endDate: '2026-02-01' })
    expect(d.change).toBe(-40)
    expect(d.changePercent).toBeCloseTo(-0.4)
  })
})
