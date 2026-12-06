import { describe, expect, it } from 'vitest'
import {
  amortizationSchedule,
  creditUtilization,
  extraPaymentProjection,
  monthlyInterestPaise,
  payoffInfo,
} from './liabilities.js'

const loan = (over = {}) => ({
  id: 'l1',
  name: 'Personal loan',
  kind: 'personal',
  originalAmount: 30000000,
  balance: 30000000, // ₹3,00,000
  interestRate: 12, // 12% p.a.
  minPayment: 350000, // ₹3,500
  dueDay: 5,
  startDate: '2026-01-01',
  ...over,
})

describe('monthlyInterestPaise', () => {
  it('computes balance × annual rate / 12 rounded to paise', () => {
    // 30000000 × 12 / 100 / 12 = 300000
    expect(monthlyInterestPaise(30000000, 12)).toBe(300000)
    // 100001 × 18.5 / 1200 = 1541.68… → 1542
    expect(monthlyInterestPaise(100001, 18.5)).toBe(1542)
  })

  it('handles zero, negative and non-finite inputs', () => {
    expect(monthlyInterestPaise(0, 12)).toBe(0)
    expect(monthlyInterestPaise(-5000, 12)).toBe(0)
    expect(monthlyInterestPaise(NaN, 12)).toBe(0)
    expect(monthlyInterestPaise(1000, 0)).toBe(0)
  })
})

describe('amortizationSchedule', () => {
  it('amortizes to zero with correct row math', () => {
    const { rows, paidOff, payoffMonth, totalInterest } = amortizationSchedule(
      loan({ balance: 120000, minPayment: 100000, interestRate: 12 }),
    )
    // month1: interest 1200, payment 100000 → principal 98800, bal 21200
    // month2: interest 212, payment 21200+212=21412 capped? payment=min(100000, 21412)=21412
    expect(rows[0]).toMatchObject({ month: 1, interest: 1200, principal: 98800, balance: 21200 })
    expect(paidOff).toBe(true)
    expect(payoffMonth).toBe(2)
    expect(totalInterest).toBe(1200 + 212)
  })

  it('reports paidOff false when minPayment cannot cover interest', () => {
    const { paidOff, payoffMonth, rows } = amortizationSchedule(
      loan({ balance: 1000000, minPayment: 1000, interestRate: 24 }),
      { maxMonths: 12 },
    )
    // interest 20000/mo > payment 1000 → balance grows; capped at 12
    expect(paidOff).toBe(false)
    expect(payoffMonth).toBeNull()
    expect(rows).toHaveLength(12)
  })

  it('handles zero balance and zero rate', () => {
    expect(amortizationSchedule(loan({ balance: 0 })).paidOff).toBe(true)
    const free = amortizationSchedule(loan({ balance: 50000, interestRate: 0, minPayment: 50000 }))
    expect(free.rows[0].interest).toBe(0)
    expect(free.paidOff).toBe(true)
  })
})

describe('payoffInfo', () => {
  it('returns an ISO payoff date from startDate', () => {
    const info = payoffInfo(loan({ balance: 120000, minPayment: 100000, interestRate: 12 }))
    expect(info.paidOff).toBe(true)
    expect(info.payoffDate).toBe('2026-02-01') // startDate + 1 month
    expect(info.monthsToPayoff).toBe(2)
    expect(info.totalInterest).toBe(1412)
  })

  it('returns nulls when the loan never amortizes', () => {
    const info = payoffInfo(loan({ minPayment: 1, balance: 1000000 }))
    expect(info.paidOff).toBe(false)
    expect(info.payoffDate).toBeNull()
  })
})

describe('creditUtilization', () => {
  it('returns balance / limit fraction', () => {
    expect(creditUtilization(loan({ balance: 40000, creditLimit: 100000 }))).toBeCloseTo(0.4)
    expect(creditUtilization(loan({ balance: 150000, creditLimit: 100000 }))).toBeCloseTo(1.5)
  })

  it('returns null without a usable limit', () => {
    expect(creditUtilization(loan({ creditLimit: undefined }))).toBeNull()
    expect(creditUtilization(loan({ creditLimit: 0 }))).toBeNull()
    expect(creditUtilization(loan({ creditLimit: -5 }))).toBeNull()
  })
})

describe('extraPaymentProjection', () => {
  it('pays highest-rate loan first (avalanche)', () => {
    const loans = [
      loan({ id: 'low', balance: 120000, interestRate: 10, minPayment: 10000 }),
      loan({ id: 'high', balance: 60000, interestRate: 24, minPayment: 5000 }),
    ]
    const r = extraPaymentProjection(loans, { extraPayment: 20000, asOf: '2026-01-01' })
    const high = r.loans.find((l) => l.id === 'high')
    const low = r.loans.find((l) => l.id === 'low')
    // high (24%): m1 int 1200 pay 5000 → 56200, extra 20000 → 36200
    //             m2 int 724  pay 5000 → 31924, extra 20000 → 11924
    //             m3 int 238  pay 5000 → 7162,  extra 7162  → 0 (paid)
    expect(high.payoffDate).toBe('2026-03-01')
    // extra then flows to low until it clears (~month 7)
    expect(low.remainingBalance).toBe(0)
    expect(r.converged).toBe(true)
    expect(r.debtFreeDate).toBe('2026-07-01')
  })

  it('handles empty input and zero extra', () => {
    const r = extraPaymentProjection([], { asOf: '2026-01-01' })
    expect(r.loans).toEqual([])
    expect(r.converged).toBe(true)
    expect(r.debtFreeDate).toBeNull()
  })

  it('reports non-convergence when payments cannot cover interest', () => {
    const r = extraPaymentProjection(
      [loan({ balance: 1000000, minPayment: 1000, interestRate: 36 })],
      { extraPayment: 0, maxMonths: 24 },
    )
    expect(r.converged).toBe(false)
    expect(r.loans[0].payoffDate).toBeNull()
    expect(r.monthsToDebtFree).toBeNull()
  })

  it('ignores already-paid loans', () => {
    const r = extraPaymentProjection([loan({ balance: 0 })], { asOf: '2026-01-01' })
    expect(r.loans).toEqual([])
  })
})
