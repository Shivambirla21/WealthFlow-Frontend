import { accountBalances } from './balances.js'
import { monthlySeries } from './cashFlow.js'
import { evaluateGoals } from './goals.js'
import { computeNetWorth } from './netWorth.js'
import { monthlyInterestPaise } from './liabilities.js'
import { portfolioSummary } from './investments.js'

/*
 * health.js — financial health score 0–100 (plan 4.10). Pure
 * functions: no React, no storage, no clock.
 *
 * Six weighted dimensions. A dimension returns a 0–100 subscore or
 * null when there is insufficient data; nulls are excluded and the
 * remaining weights renormalise, so sparse data doesn't fake a score.
 *
 * Weights (must sum to 100):
 *   savings        20  — 3-month average savings rate; 30%+ → 100
 *   spending       20  — quarter-over-quarter expense growth;
 *                        flat or falling → 100, +25% → 0
 *   debt           20  — monthly loan interest ÷ monthly income;
 *                        ≤2% → 100, ≥20% → 0
 *   emergencyFund  15  — liquid cash ÷ avg monthly expense;
 *                        0 months → 0, ≥6 months → 100
 *   investments    15  — invested value ÷ net worth;
 *                        0% → 0, ≥30% → 100
 *   goals          10  — share of goals on-track/ahead;
 *                        all behind → 0, all ahead/on-track → 100
 */

export const HEALTH_WEIGHTS = {
  savings: 20,
  spending: 20,
  debt: 20,
  emergencyFund: 15,
  investments: 15,
  goals: 10,
}

const clamp01 = (n) => Math.min(1, Math.max(0, n))
const scale = (value, lo, hi) =>
  value == null ? null : Math.round(clamp01((value - lo) / (hi - lo)) * 100)

function asISO(value) {
  return typeof value === 'string' ? value.slice(0, 10) : null
}

function threeMonthFlow(ctx) {
  const asOf = asISO(ctx.asOf)
  const series = monthlySeries(ctx.transactions ?? [], { months: 3, endDate: asOf })
  const income = series.reduce((s, m) => s + m.income, 0)
  const expense = series.reduce((s, m) => s + m.expense, 0)
  return {
    income,
    expense,
    savingsRate: income > 0 ? (income - expense) / income : null,
    months: series.length,
  }
}

function liquidCash(ctx) {
  const accounts = Array.isArray(ctx.accounts) ? ctx.accounts : []
  const txns = Array.isArray(ctx.transactions) ? ctx.transactions : []
  const balances = accountBalances(accounts, txns)
  return accounts.reduce((sum, a) => {
    if (!['bank', 'cash', 'wallet'].includes(a.type) || a.archived) return sum
    return sum + Math.max(0, balances.get(a.id) ?? 0)
  }, 0)
}

function monthlyLoanInterest(ctx) {
  return (Array.isArray(ctx.liabilities) ? ctx.liabilities : []).reduce(
    (sum, l) => sum + monthlyInterestPaise(l.balance ?? 0, l.interestRate ?? 0),
    0,
  )
}

/* ---- dimension scorers (each returns 0–100 or null) ---- */

export function scoreSavings(ctx) {
  const { savingsRate: rate, months } = threeMonthFlow(ctx)
  if (rate == null || months === 0) return null
  // 0% → 0, 30% → 100 (negative savings clamps to 0)
  return scale(rate, 0, 0.3)
}

export function scoreSpending(ctx) {
  const asOf = asISO(ctx.asOf)
  if (!asOf) return null
  const series = monthlySeries(ctx.transactions ?? [], { months: 6, endDate: asOf })
  if (series.length < 4) return null
  const last3 = series.slice(-3).reduce((s, m) => s + m.expense, 0)
  const prev3 = series.slice(0, 3).reduce((s, m) => s + m.expense, 0)
  // No recent spending → nothing to judge; no prior spending → no baseline.
  if (last3 <= 0 || prev3 <= 0) return null
  const growth = last3 / prev3 - 1
  // growth ≤ 0 → 100; growth ≥ 25% → 0
  return Math.round(clamp01((0.25 - Math.max(0, growth)) / 0.25) * 100)
}

export function scoreDebt(ctx) {
  const { income, months } = threeMonthFlow(ctx)
  if (months === 0) return null
  const monthlyInterest = monthlyLoanInterest(ctx)
  if (income <= 0) return monthlyInterest > 0 ? 0 : null
  const monthlyIncome = income / months
  const share = monthlyInterest / monthlyIncome
  // share ≤ 2% → 100; share ≥ 20% → 0
  return scale(0.2 - share, 0, 0.18)
}

export function scoreEmergencyFund(ctx) {
  const { expense, months } = threeMonthFlow(ctx)
  if (months === 0) return null
  const avgMonthlyExpense = expense / months
  if (avgMonthlyExpense <= 0) return null
  const monthsCovered = liquidCash(ctx) / avgMonthlyExpense
  return scale(monthsCovered, 0, 6)
}

export function scoreInvestments(ctx) {
  const nw = computeNetWorth({
    accounts: ctx.accounts ?? [],
    transactions: ctx.transactions ?? [],
    assets: ctx.assets ?? [],
    liabilities: ctx.liabilities ?? [],
    holdings: ctx.holdings ?? [],
  })
  if (nw.netWorth <= 0) return null
  const invested = portfolioSummary(ctx.holdings ?? []).totalValue
  return scale(invested / nw.netWorth, 0, 0.3)
}

export function scoreGoals(ctx) {
  const goals = evaluateGoals(ctx.goals ?? [], ctx.contributions ?? [], { asOf: ctx.asOf })
  if (!goals.length) return null
  // ahead/on-track = 1, behind = 0; on-track counts half? keep binary-ish:
  // score = share fully healthy (ahead or on-track)
  const healthy = goals.filter((g) => g.status !== 'behind').length
  return Math.round((healthy / goals.length) * 100)
}

export const HEALTH_DIMENSIONS = {
  savings: scoreSavings,
  spending: scoreSpending,
  debt: scoreDebt,
  emergencyFund: scoreEmergencyFund,
  investments: scoreInvestments,
  goals: scoreGoals,
}

/*
 * financialHealth(ctx) →
 *   { score, dimensions: { name: { score, weight, detail } } }
 * score is the weighted average of non-null dimensions (renormalised);
 * null when every dimension lacks data.
 */
export function financialHealth(ctx = {}) {
  const dimensions = {}
  let weighted = 0
  let weightSum = 0

  for (const [name, fn] of Object.entries(HEALTH_DIMENSIONS)) {
    const score = fn(ctx)
    dimensions[name] = { score, weight: HEALTH_WEIGHTS[name] }
    if (score != null) {
      weighted += score * HEALTH_WEIGHTS[name]
      weightSum += HEALTH_WEIGHTS[name]
    }
  }

  return {
    score: weightSum > 0 ? Math.round(weighted / weightSum) : null,
    dimensions,
  }
}
