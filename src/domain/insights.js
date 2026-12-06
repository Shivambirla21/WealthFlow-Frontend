import { addMonths } from '../utils/date.js'
import { accountBalances } from './balances.js'
import { cashFlowByCategory, monthlySeries } from './cashFlow.js'
import { budgetSummary } from './budgets.js'
import { evaluateGoals } from './goals.js'
import { allocationByAssetClass, portfolioSummary } from './investments.js'
import { dueWithin, recurringStatus, totalMonthlyRecurring } from './recurring.js'

/*
 * insights.js — rules engine (plan 4.9). Pure functions: no React, no
 * storage, no clock. `asOf` is an ISO date supplied by the caller.
 *
 * Every rule is a small function (ctx) => insight | insight[] | null.
 * An insight is:
 *   { id, section, severity, title, explanation, metric, why,
 *     action: { label, to } }
 * `id` is stable across runs so dismissed/read state can be persisted
 * (see insightState schema). `metric.value` is raw paise or a fraction;
 * formatting is the UI's job. `to` is an app route.
 *
 * Thresholds (documented constants):
 *   CATEGORY_UP_MIN_PCT    20% spending rise vs last month
 *   CATEGORY_UP_MIN_PAISE  ₹50 absolute floor so noise doesn't fire
 *   SUBSCRIPTION_MAX_SHARE recurring costs > 20% of avg monthly income
 *   IDLE_CASH_MONTHS       6 months of expenses held as idle liquid cash
 *   PAYMENT_DUE_SOON_DAYS  3
 *   CONCENTRATION_MAX      one asset class > 60% of portfolio value
 *   BEST_MONTH_WINDOW      12 months
 */

export const CATEGORY_UP_MIN_PCT = 0.2
export const CATEGORY_UP_MIN_PAISE = 5000
export const SUBSCRIPTION_MAX_SHARE = 0.2
export const IDLE_CASH_MONTHS = 6
export const PAYMENT_DUE_SOON_DAYS = 3
export const CONCENTRATION_MAX = 0.6
export const BEST_MONTH_WINDOW = 12

const MONTHS_WINDOW = 3

function asISO(value) {
  return typeof value === 'string' ? value.slice(0, 10) : null
}

function currentMonth(ctx) {
  return asISO(ctx.asOf)?.slice(0, 7) ?? null
}

function monthRange(monthKey) {
  const start = `${monthKey}-01`
  const [y, m] = monthKey.split('-').map(Number)
  const last = new Date(y, m, 0).getDate()
  return { startDate: start, endDate: `${monthKey}-${String(last).padStart(2, '0')}` }
}

function insight(id, section, severity, title, explanation, metric, why, action) {
  return { id, section, severity, title, explanation, metric, why, action }
}

/* ---- individual rules ---- */

// Expense in a category up ≥20% and ≥₹50 vs the same period last month.
export function ruleCategoryUp(ctx) {
  const month = currentMonth(ctx)
  if (!month) return []
  const prevMonth = addMonths(`${month}-15`, -1).slice(0, 7)
  const txns = Array.isArray(ctx.transactions) ? ctx.transactions : []
  const cats = Array.isArray(ctx.categories) ? ctx.categories : []

  const thisRows = cashFlowByCategory(txns, cats, monthRange(month)).filter((r) => r.expense > 0)
  const prevMap = new Map(
    cashFlowByCategory(txns, cats, monthRange(prevMonth)).map((r) => [
      r.categoryId ?? 'uncategorized',
      r.expense,
    ]),
  )

  const out = []
  for (const row of thisRows) {
    const key = row.categoryId ?? 'uncategorized'
    const prev = prevMap.get(key) ?? 0
    const delta = row.expense - prev
    if (prev <= 0 || delta < CATEGORY_UP_MIN_PAISE) continue
    if (delta / prev < CATEGORY_UP_MIN_PCT) continue
    out.push(
      insight(
        `category-up-${key}-${month}`,
        'cash-flow',
        'warning',
        `${row.name} spending is up`,
        `You spent ${row.expense} on ${row.name} this month vs ${prev} last month.`,
        { label: 'Increase', value: delta / prev },
        `Flagged because spending rose ≥${CATEGORY_UP_MIN_PCT * 100}% and ≥₹${CATEGORY_UP_MIN_PAISE / 100} versus the prior month.`,
        { label: 'View transactions', to: '/transactions' },
      ),
    )
  }
  return out
}

// Any budget in 'over' or 'near' status this month.
export function ruleBudgets(ctx) {
  const month = currentMonth(ctx)
  if (!month) return []
  const summary = budgetSummary(ctx.budgets ?? [], ctx.transactions ?? [], { month })
  const cats = new Map((ctx.categories ?? []).map((c) => [c.id, c.name]))
  return summary.budgets
    .filter((b) => b.status !== 'ok')
    .map((b) => {
      const name = cats.get(b.budget.categoryId) ?? 'Budget'
      const over = b.status === 'over'
      return insight(
        `budget-${b.status}-${b.budget.id}-${month}`,
        'budgets',
        over ? 'danger' : 'warning',
        over ? `${name} budget exceeded` : `${name} budget almost used`,
        over
          ? `You have spent ${b.spent} against a ${b.budget.limit} limit for ${name}.`
          : `${Math.round((b.percent ?? 0) * 100)}% of the ${name} budget is used.`,
        { label: 'Used', value: b.percent },
        over
          ? 'Triggered because spend passed 100% of the monthly limit.'
          : 'Triggered because spend reached 80–100% of the monthly limit.',
        { label: 'View budgets', to: '/budgets' },
      )
    })
}

// Total monthly-equivalent recurring cost vs average income.
export function ruleSubscriptionTotal(ctx) {
  const recurring = (ctx.recurring ?? []).filter((r) => r.active !== false)
  const monthly = totalMonthlyRecurring(recurring)
  if (monthly <= 0) return null

  const txns = Array.isArray(ctx.transactions) ? ctx.transactions : []
  const asOf = asISO(ctx.asOf)
  const series = monthlySeries(txns, { months: MONTHS_WINDOW, endDate: asOf })
  const avgIncome = series.length ? series.reduce((s, m) => s + m.income, 0) / series.length : 0
  if (avgIncome <= 0 || monthly / avgIncome <= SUBSCRIPTION_MAX_SHARE) return null

  return insight(
    `subscriptions-high-${currentMonth(ctx) ?? 'all'}`,
    'recurring',
    'warning',
    'Recurring payments are a large share of income',
    `Recurring commitments total about ${monthly} per month, over ${Math.round(SUBSCRIPTION_MAX_SHARE * 100)}% of your average monthly income.`,
    { label: 'Share of income', value: monthly / avgIncome },
    `Triggered because monthly-equivalent recurring costs exceed ${SUBSCRIPTION_MAX_SHARE * 100}% of the 3-month average income.`,
    { label: 'Review recurring', to: '/recurring' },
  )
}

// Liquid cash far above the emergency-fund buffer (6 months expenses).
export function ruleIdleCash(ctx) {
  const asOf = asISO(ctx.asOf)
  if (!asOf) return null
  const accounts = Array.isArray(ctx.accounts) ? ctx.accounts : []
  const txns = Array.isArray(ctx.transactions) ? ctx.transactions : []

  const balances = accountBalances(accounts, txns)
  const liquid = accounts.reduce((sum, a) => {
    if (!['bank', 'cash', 'wallet'].includes(a.type) || a.archived) return sum
    return sum + Math.max(0, balances.get(a.id) ?? 0)
  }, 0)

  const series = monthlySeries(txns, { months: MONTHS_WINDOW, endDate: asOf })
  const avgExpense = series.length ? series.reduce((s, m) => s + m.expense, 0) / series.length : 0
  if (avgExpense <= 0) return null

  const buffer = IDLE_CASH_MONTHS * avgExpense
  const idle = liquid - buffer
  if (idle <= 0) return null

  return insight(
    'idle-cash',
    'dashboard',
    'info',
    'Cash beyond your emergency buffer',
    `You hold about ${idle} in liquid accounts above a ${IDLE_CASH_MONTHS}-month expense buffer.`,
    { label: 'Idle amount', value: idle },
    `Triggered because liquid bank/cash/wallet balances exceed ${IDLE_CASH_MONTHS}× average monthly expenses.`,
    { label: 'View net worth', to: '/net-worth' },
  )
}

// Goals ahead of or behind schedule.
export function ruleGoals(ctx) {
  const goals = evaluateGoals(ctx.goals ?? [], ctx.contributions ?? [], { asOf: ctx.asOf })
  const out = []
  for (const g of goals) {
    if (g.status === 'on-track') continue
    const behind = g.status === 'behind'
    out.push(
      insight(
        `goal-${g.status}-${g.goal.id}`,
        'goals',
        behind ? 'warning' : 'info',
        behind ? `${g.goal.name} is behind schedule` : `${g.goal.name} is ahead of schedule`,
        behind
          ? `At the current pace ${g.goal.name} finishes ${g.projectedCompletion ?? 'never'} vs target ${g.goal.targetDate}.`
          : `${g.goal.name} is projected to finish ${g.projectedCompletion ?? ''} before the ${g.goal.targetDate} target.`,
        {
          label: behind ? 'Monthly needed' : 'Projected completion',
          value: behind ? g.monthlyNeeded : null,
        },
        behind
          ? 'Triggered because projected completion falls after the target month.'
          : 'Triggered because projected completion lands before the target month.',
        { label: 'View goals', to: '/goals' },
      ),
    )
  }
  return out
}

// Recurring payments due within N days or overdue.
export function rulePaymentsDue(ctx) {
  const asOf = asISO(ctx.asOf)
  if (!asOf) return []
  const recurring = (ctx.recurring ?? []).filter((r) => r.active !== false)
  const out = []

  for (const r of recurring) {
    const status = recurringStatus(r, { asOf })
    if (status === 'overdue') {
      out.push(
        insight(
          `payment-overdue-${r.id}`,
          'recurring',
          'danger',
          `${r.name} payment overdue`,
          `The ${r.nextDueDate} payment of ${r.amount} is overdue.`,
          { label: 'Amount', value: r.amount },
          'Triggered because nextDueDate is in the past with no covering payment.',
          { label: 'Mark paid', to: '/recurring' },
        ),
      )
    }
  }

  const soon = dueWithin(ctx.recurring ?? [], {
    asOf,
    days: PAYMENT_DUE_SOON_DAYS,
  }).filter((d) => d.status !== 'overdue' && d.daysUntil >= 0)
  for (const d of soon) {
    out.push(
      insight(
        `payment-due-${d.recurring.id}-${d.nextDue}`,
        'recurring',
        'warning',
        `${d.recurring.name} due in ${d.daysUntil} day${d.daysUntil === 1 ? '' : 's'}`,
        `${d.recurring.amount} is due on ${d.nextDue}.`,
        { label: 'Days until due', value: d.daysUntil },
        `Triggered because the payment falls within ${PAYMENT_DUE_SOON_DAYS} days.`,
        { label: 'View recurring', to: '/recurring' },
      ),
    )
  }
  return out
}

// Best (highest net) cash-flow month in the last 12 months.
export function ruleBestMonth(ctx) {
  const asOf = asISO(ctx.asOf)
  if (!asOf) return null
  const series = monthlySeries(ctx.transactions ?? [], {
    months: BEST_MONTH_WINDOW,
    endDate: asOf,
  })
  const best = series.reduce((a, b) => (b.net > (a?.net ?? -Infinity) ? b : a), null)
  if (!best || best.net <= 0) return null
  const worst = series.reduce((a, b) => (b.net < (a?.net ?? Infinity) ? b : a), null)
  if (!worst || worst.month === best.month) return null
  return insight(
    `best-month-${best.month}`,
    'cash-flow',
    'info',
    `Best month: ${best.month}`,
    `Your strongest cash-flow month was ${best.month} with net ${best.net} (worst: ${worst.month}).`,
    { label: 'Net', value: best.net },
    `Triggered as the highest net month across the last ${BEST_MONTH_WINDOW} months.`,
    { label: 'View cash flow', to: '/cash-flow' },
  )
}

// One asset class dominating the portfolio.
export function ruleInvestmentConcentration(ctx) {
  const holdings = ctx.holdings ?? []
  const summary = portfolioSummary(holdings)
  if (summary.totalValue <= 0) return null
  const alloc = allocationByAssetClass(holdings)
  const top = alloc[0]
  if (!top || top.percent <= CONCENTRATION_MAX) return null
  return insight(
    `concentration-${top.assetClass}`,
    'investments',
    'warning',
    `${top.assetClass} is ${Math.round(top.percent * 100)}% of your portfolio`,
    `A single asset class dominates your holdings, which concentrates risk.`,
    { label: 'Share', value: top.percent },
    `Triggered because the largest asset class exceeds ${CONCENTRATION_MAX * 100}% of total value.`,
    { label: 'View investments', to: '/investments' },
  )
}

export const INSIGHT_RULES = [
  ruleCategoryUp,
  ruleBudgets,
  ruleSubscriptionTotal,
  ruleIdleCash,
  ruleGoals,
  rulePaymentsDue,
  ruleBestMonth,
  ruleInvestmentConcentration,
]

const SEVERITY_ORDER = { danger: 0, warning: 1, info: 2, success: 3 }

/*
 * deriveInsights(ctx) → insights sorted danger → warning → info →
 * success, then by id. Pass `dismissedIds` (array or Set) to drop
 * previously dismissed insights — ids are stable so dismissal persists.
 */
export function deriveInsights(ctx = {}, { dismissedIds } = {}) {
  const dismissed = dismissedIds instanceof Set ? dismissedIds : new Set(dismissedIds ?? [])
  const out = []
  for (const rule of INSIGHT_RULES) {
    const result = rule(ctx)
    if (!result) continue
    for (const i of Array.isArray(result) ? result : [result]) {
      if (i && !dismissed.has(i.id)) out.push(i)
    }
  }
  return out.sort(
    (a, b) =>
      (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9) ||
      a.id.localeCompare(b.id),
  )
}
