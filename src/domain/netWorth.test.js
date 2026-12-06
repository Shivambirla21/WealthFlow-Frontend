import { describe, expect, it } from 'vitest'
import { computeNetWorth } from './netWorth.js'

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
