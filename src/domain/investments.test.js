import { describe, expect, it } from 'vitest'
import {
  allocationByAssetClass,
  holdingDetails,
  holdingGain,
  holdingInvested,
  holdingReturnPct,
  holdingValue,
  portfolioSummary,
} from './investments.js'

const holding = (over = {}) => ({
  id: 'h1',
  name: 'Index fund',
  assetClass: 'mutual-fund',
  quantity: 10,
  avgPrice: 100000, // ₹1,000
  currentPrice: 120000, // ₹1,200
  ...over,
})

describe('per-holding math', () => {
  it('computes value, invested and gain', () => {
    const h = holding()
    expect(holdingValue(h)).toBe(1200000)
    expect(holdingInvested(h)).toBe(1000000)
    expect(holdingGain(h)).toBe(200000)
    expect(holdingReturnPct(h)).toBeCloseTo(0.2)
  })

  it('rounds fractional quantity × price to paise', () => {
    const h = holding({ quantity: 1.5, currentPrice: 100001, avgPrice: 99999 })
    expect(holdingValue(h)).toBe(150002) // 150001.5 → 150002
    expect(holdingInvested(h)).toBe(149999) // 149998.5 → 149999 (round half up)
    expect(holdingGain(h)).toBe(3)
  })

  it('returns null returnPct when nothing was invested', () => {
    expect(holdingReturnPct(holding({ avgPrice: 0 }))).toBeNull()
    expect(holdingReturnPct(holding({ quantity: 0 }))).toBeNull()
  })

  it('handles negative gain and missing fields', () => {
    const h = holding({ currentPrice: 50000 })
    expect(holdingGain(h)).toBe(-500000)
    expect(holdingReturnPct(h)).toBeCloseTo(-0.5)
    expect(holdingValue({})).toBe(0)
  })
})

describe('holdingDetails', () => {
  it('returns one row per holding preserving order', () => {
    const rows = holdingDetails([holding({ id: 'a' }), holding({ id: 'b', name: 'Gold' })])
    expect(rows.map((r) => r.id)).toEqual(['a', 'b'])
    expect(rows[0]).toMatchObject({ name: 'Index fund', assetClass: 'mutual-fund' })
  })

  it('handles empty input', () => {
    expect(holdingDetails([])).toEqual([])
    expect(holdingDetails(null)).toEqual([])
  })
})

describe('portfolioSummary', () => {
  it('totals value, invested and gain across holdings', () => {
    const s = portfolioSummary([
      holding({ id: 'a' }), // value 1200000, invested 1000000
      holding({
        id: 'b',
        assetClass: 'equity',
        quantity: 5,
        avgPrice: 200000,
        currentPrice: 100000,
      }), // value 500000, invested 1000000
    ])
    expect(s.totalValue).toBe(1700000)
    expect(s.totalInvested).toBe(2000000)
    expect(s.totalGain).toBe(-300000)
    expect(s.returnPct).toBeCloseTo(-0.15)
    expect(s.count).toBe(2)
  })

  it('returns null returnPct for empty portfolio', () => {
    const s = portfolioSummary([])
    expect(s).toMatchObject({
      totalValue: 0,
      totalInvested: 0,
      totalGain: 0,
      returnPct: null,
      count: 0,
    })
  })
})

describe('allocationByAssetClass', () => {
  it('groups value by class sorted descending with percent of total', () => {
    const rows = allocationByAssetClass([
      holding({ id: 'a', assetClass: 'equity' }), // 1200000
      holding({ id: 'b', assetClass: 'equity', quantity: 5, currentPrice: 40000 }), // 200000
      holding({ id: 'c', assetClass: 'gold', quantity: 2, currentPrice: 7000000 }), // 14000000
    ])
    expect(rows.map((r) => r.assetClass)).toEqual(['gold', 'equity'])
    expect(rows[0].value).toBe(14000000)
    expect(rows[1].value).toBe(1400000)
    expect(rows[0].percent + rows[1].percent).toBeCloseTo(1)
  })

  it('handles empty input and missing assetClass', () => {
    expect(allocationByAssetClass([])).toEqual([])
    const rows = allocationByAssetClass([holding({ assetClass: undefined })])
    expect(rows[0].assetClass).toBe('other')
  })
})
