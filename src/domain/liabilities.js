import { addMonths } from '../utils/date.js'

/*
 * liabilities.js — debt math (plan 4.5). Pure functions: no React, no
 * storage, no clock. Money is integer paise; interestRate is an annual
 * percentage (18.5 means 18.5% p.a.).
 *
 * Simplifications (documented, deterministic):
 * - Monthly interest = round(balance × rate / 100 / 12)
 * - The monthly payment is `minPayment`; there is no separate EMI
 *   field, so the schedule amortizes at minPayment.
 * - Schedules are capped at MAX_SCHEDULE_MONTHS; a loan that cannot be
 *   repaid within the cap reports paidOff:false and null dates.
 * - extraPaymentProjection pays every loan its minPayment each month
 *   and directs the whole extra amount at the highest-rate loan still
 *   outstanding (avalanche), moving to the next when one is cleared.
 */

export const MAX_SCHEDULE_MONTHS = 600 // 50 years

const round = (n) => Math.round(n)

export function monthlyInterestPaise(balance, annualRatePct) {
  if (!Number.isFinite(balance) || !Number.isFinite(annualRatePct)) return 0
  return round((Math.max(0, balance) * annualRatePct) / 100 / 12)
}

function paymentFor(liability) {
  // Payment must at least cover the first month's interest to make
  // progress; callers can raise minPayment themselves.
  return Math.max(0, liability.minPayment ?? 0)
}

/*
 * amortizationSchedule(liability, { maxMonths }) →
 *   { rows: [{ month, payment, interest, principal, balance }],
 *     paidOff, payoffMonth, totalInterest }
 * `month` is an index (1-based) from the start; convert with
 * addMonths(startDate, month - 1) for a date.
 */
export function amortizationSchedule(liability, { maxMonths = MAX_SCHEDULE_MONTHS } = {}) {
  const rows = []
  let balance = liability.balance ?? 0
  let totalInterest = 0
  let month = 0

  while (balance > 0 && month < maxMonths) {
    month += 1
    const interest = monthlyInterestPaise(balance, liability.interestRate)
    let payment = Math.min(paymentFor(liability), balance + interest)
    // Never let the payment drop below interest+1 when a balance
    // remains — that would loop forever; cap still terminates.
    if (payment <= interest && balance + interest > 0) {
      payment = Math.min(balance + interest, interest + 1)
    }
    const principal = payment - interest
    balance = Math.max(0, balance - principal)
    totalInterest += interest
    rows.push({ month, payment, interest, principal, balance })
  }

  return {
    rows,
    paidOff: balance === 0,
    payoffMonth: balance === 0 ? month : null,
    totalInterest,
  }
}

/*
 * payoffInfo(liability, { asOf }) →
 *   { payoffDate, totalInterest, monthsToPayoff, paidOff }
 * payoffDate is an ISO date (asOf + payoffMonth - 1 months) or null.
 */
export function payoffInfo(liability, { asOf } = {}) {
  const { paidOff, payoffMonth, totalInterest } = amortizationSchedule(liability)
  const start = typeof liability.startDate === 'string' ? liability.startDate : asOf
  return {
    paidOff,
    payoffDate: paidOff && start ? addMonths(start.slice(0, 10), payoffMonth - 1) : null,
    totalInterest,
    monthsToPayoff: paidOff ? payoffMonth : null,
  }
}

/*
 * creditUtilization(liability) → balance / creditLimit as a fraction,
 * or null when there is no limit or the limit is 0. >1 means over-limit.
 */
export function creditUtilization(liability) {
  const limit = liability.creditLimit
  if (!Number.isFinite(limit) || limit <= 0) return null
  return (liability.balance ?? 0) / limit
}

function cloneLoan(l) {
  return {
    id: l.id,
    name: l.name,
    balance: l.balance ?? 0,
    interestRate: l.interestRate ?? 0,
    minPayment: l.minPayment ?? 0,
  }
}

/*
 * extraPaymentProjection(liabilities, { extraPayment = 0, asOf,
 * maxMonths = 1200 }) →
 *   { loans: [{ id, payoffDate, monthsToPayoff, totalInterest }],
 *     debtFreeDate, monthsToDebtFree, converged }
 *
 * Each month every outstanding loan accrues interest and pays
 * minPayment; the extra payment goes entirely to the highest-rate
 * outstanding loan. Balances that cannot be cleared within maxMonths
 * keep balance > 0 and report payoffDate null; converged is false.
 */
export function extraPaymentProjection(
  liabilities = [],
  { extraPayment = 0, asOf, maxMonths = 1200 } = {},
) {
  const loans = (Array.isArray(liabilities) ? liabilities : [])
    .filter((l) => (l.balance ?? 0) > 0)
    .map(cloneLoan)
  const totals = new Map(loans.map((l) => [l.id, { interest: 0, payoffMonth: null }]))

  const start = typeof asOf === 'string' ? asOf.slice(0, 10) : null
  const monthDate = (m) => (start ? addMonths(start, m - 1) : null)

  let month = 0
  let outstanding = loans.length
  while (outstanding > 0 && month < maxMonths) {
    month += 1
    // accrue + minimum payments
    for (const loan of loans) {
      if (loan.balance <= 0) continue
      const interest = monthlyInterestPaise(loan.balance, loan.interestRate)
      const payment = Math.min(loan.minPayment, loan.balance + interest)
      loan.balance = Math.max(0, loan.balance + interest - payment)
      totals.get(loan.id).interest += interest
    }
    // avalanche: dump the whole extra on the highest-rate debtor
    if (extraPayment > 0) {
      const target = loans
        .filter((l) => l.balance > 0)
        .sort((a, b) => b.interestRate - a.interestRate || a.id.localeCompare(b.id))[0]
      if (target) {
        const pay = Math.min(extraPayment, target.balance)
        target.balance = Math.max(0, target.balance - pay)
      }
    }
    for (const loan of loans) {
      if (loan.balance === 0 && totals.get(loan.id).payoffMonth === null) {
        totals.get(loan.id).payoffMonth = month
      }
    }
    outstanding = loans.filter((l) => l.balance > 0).length
  }

  const results = loans.map((l) => {
    const t = totals.get(l.id)
    return {
      id: l.id,
      payoffDate: t.payoffMonth !== null ? monthDate(t.payoffMonth) : null,
      monthsToPayoff: t.payoffMonth,
      totalInterest: t.interest,
      remainingBalance: l.balance,
    }
  })
  const lastPayoff = Math.max(0, ...results.map((r) => r.monthsToPayoff ?? 0))
  return {
    loans: results,
    debtFreeDate: outstanding === 0 && lastPayoff > 0 ? monthDate(lastPayoff) : null,
    monthsToDebtFree: outstanding === 0 && lastPayoff > 0 ? lastPayoff : null,
    converged: outstanding === 0,
  }
}
