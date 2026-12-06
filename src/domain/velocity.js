import { addDays, addMonths, daysBetween } from '../utils/date.js'
import { cashFlowSummary } from './cashFlow.js'
import { monthlyInterestPaise } from './liabilities.js'

/*
 * velocity.js — wealth speed and freedom clock (plan 4.8). Pure
 * functions: no React, no storage, no clock. Money is integer paise;
 * rates may be fractional paise (they are velocities, not amounts).
 *
 * wealthVelocity = income − expenses − loan interest + estimated asset
 * growth, measured over `lookbackDays` (default 30) ending at `asOf`.
 *
 * Asset growth is an ESTIMATE: for each asset with ≥2 valuations in
 * the last 90 days we annualise the observed CAGR and apply it to the
 * asset's currentValue. The result is always flagged `estimate: true`
 * and is 0 when there is not enough valuation history.
 */

export const VELOCITY_LOOKBACK_DAYS = 30
export const ASSET_GROWTH_WINDOW_DAYS = 90
const DAYS_PER_YEAR = 365.25

function asISO(value) {
  return typeof value === 'string' ? value.slice(0, 10) : null
}

// Estimated annual growth in paise/year across all assets.
export function estimatedAssetGrowthPaise(assets = [], { asOf } = {}) {
  const today = asISO(asOf)
  const list = Array.isArray(assets) ? assets : []
  if (!today) return { annualPaise: 0, estimate: true, assetsWithHistory: 0 }

  const windowStart = addDays(today, -ASSET_GROWTH_WINDOW_DAYS)
  let annualPaise = 0
  let withHistory = 0

  for (const asset of list) {
    const vals = (Array.isArray(asset.valuations) ? asset.valuations : [])
      .filter((v) => {
        const d = asISO(v.date)
        return d && d >= windowStart && d <= today && Number.isFinite(v.value)
      })
      .sort((a, b) => (a.date < b.date ? -1 : 1))
    if (vals.length < 2) continue

    const first = vals[0]
    const last = vals[vals.length - 1]
    const spanDays = Math.max(1, daysBetween(asISO(first.date), asISO(last.date)))
    if (first.value <= 0 || last.value <= 0) continue // CAGR needs positive values

    const cagr = Math.pow(last.value / first.value, DAYS_PER_YEAR / spanDays) - 1
    annualPaise += (asset.currentValue ?? 0) * cagr
    withHistory += 1
  }

  return { annualPaise, estimate: true, assetsWithHistory: withHistory }
}

function loanInterestPerDay(liabilities = []) {
  const list = Array.isArray(liabilities) ? liabilities : []
  const monthly = list.reduce(
    (sum, l) => sum + monthlyInterestPaise(l.balance ?? 0, l.interestRate ?? 0),
    0,
  )
  return (monthly * 12) / DAYS_PER_YEAR
}

/*
 * wealthVelocity({ transactions, liabilities, assets, asOf,
 * lookbackDays }) →
 *   { perMinute, perHour, perDay, perMonth, perYear,
 *     components: { incomePerDay, expensePerDay, interestPerDay,
 *                   assetGrowthPerDay },
 *     assetGrowth: { estimate: true, annualPaise, assetsWithHistory },
 *     lookbackDays }
 *
 * income/expense come from cashFlowSummary over the lookback window;
 * interest is the run-rate of current loan balances; asset growth is
 * the 90-day-annualised estimate described above.
 */
export function wealthVelocity({
  transactions = [],
  liabilities = [],
  assets = [],
  asOf,
  lookbackDays = VELOCITY_LOOKBACK_DAYS,
} = {}) {
  const today = asISO(asOf)
  const lookback =
    Number.isFinite(lookbackDays) && lookbackDays > 0 ? lookbackDays : VELOCITY_LOOKBACK_DAYS
  const start = today ? addDays(today, -lookback) : null

  const { income, expense } = cashFlowSummary(
    Array.isArray(transactions) ? transactions : [],
    start ? { startDate: start, endDate: today } : {},
  )

  const incomePerDay = income / lookback
  const expensePerDay = expense / lookback
  const interestPerDay = loanInterestPerDay(liabilities)
  const growth = estimatedAssetGrowthPaise(assets, { asOf: today })
  const assetGrowthPerDay = growth.annualPaise / DAYS_PER_YEAR

  const netPerDay = incomePerDay - expensePerDay - interestPerDay + assetGrowthPerDay

  return {
    perMinute: netPerDay / 1440,
    perHour: netPerDay / 24,
    perDay: netPerDay,
    perMonth: netPerDay * (DAYS_PER_YEAR / 12),
    perYear: netPerDay * DAYS_PER_YEAR,
    components: {
      incomePerDay,
      expensePerDay,
      interestPerDay,
      assetGrowthPerDay,
    },
    assetGrowth: growth,
    lookbackDays: lookback,
  }
}

/*
 * freedomClock({ targetAmount, netWorth, monthlySavings, asOf }) →
 *   { months, targetDate, alreadyThere }
 * months = ceil((target − netWorth) / monthlySavings). Returns
 * alreadyThere:true with months 0 when net worth already covers the
 * target; months null when monthlySavings <= 0 and the target is not
 * yet reached (never arrives on this path).
 */
export function freedomClock({ targetAmount, netWorth = 0, monthlySavings = 0, asOf } = {}) {
  const target = targetAmount ?? 0
  const current = netWorth ?? 0
  const monthly = monthlySavings ?? 0
  const gap = Math.max(0, target - current)
  const today = asISO(asOf)

  if (gap === 0) {
    return { months: 0, targetDate: today, alreadyThere: true }
  }
  if (monthly <= 0 || !today) {
    return { months: null, targetDate: null, alreadyThere: false }
  }
  const months = Math.ceil(gap / monthly)
  return { months, targetDate: addMonths(today, months), alreadyThere: false }
}
