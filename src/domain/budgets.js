/*
 * budgets.js — budget evaluation (plan 4.3). Pure functions: no React,
 * no storage, no clock. Money is integer paise.
 *
 * A budget is { id, month: 'YYYY-MM', categoryId, limit }. Spend for a
 * budget is the sum of expense transactions in that category during
 * that calendar month; transfers and income never count.
 *
 * Status thresholds (of limit):
 *   ok   — spent < 80% of limit
 *   near — 80% ≤ spent ≤ 100%
 *   over — spent > 100%
 * A zero-limit budget is 'over' as soon as anything is spent, 'ok'
 * when nothing is spent (percent is reported as null to avoid
 * division by zero).
 */

export const BUDGET_OK_MAX = 0.8

export function budgetStatus(percent) {
  if (percent === null || Number.isNaN(percent)) return 'ok'
  if (percent > 1) return 'over' // Infinity lands here too
  if (percent >= BUDGET_OK_MAX) return 'near'
  return 'ok'
}

function monthOf(date) {
  return typeof date === 'string' ? date.slice(0, 7) : null
}

// Total expense spend for one budget against transactions.
export function budgetSpent(budget, transactions = []) {
  const list = Array.isArray(transactions) ? transactions : []
  let spent = 0
  for (const t of list) {
    if (t.type !== 'expense') continue
    if (t.categoryId !== budget.categoryId) continue
    if (monthOf(t.date) !== budget.month) continue
    spent += t.amount ?? 0
  }
  return spent
}

/*
 * evaluateBudget(budget, transactions) →
 *   { budget, spent, remaining, percent, status }
 * percent = spent / limit (null when limit is 0); remaining may be
 * negative when over budget. status ∈ 'ok' | 'near' | 'over'.
 */
export function evaluateBudget(budget, transactions = []) {
  const spent = budgetSpent(budget, transactions)
  const limit = budget.limit ?? 0
  const percent = limit > 0 ? spent / limit : null
  return {
    budget,
    spent,
    remaining: limit - spent,
    percent,
    status: budgetStatus(percent === null ? (spent > 0 ? Infinity : 0) : percent),
  }
}

/*
 * budgetSummary(budgets, transactions, { month }) →
 *   { month, budgets: [evaluated...], totalLimit, totalSpent,
 *     totalRemaining, percent, status }
 * Only budgets for `month` are evaluated. Overall percent compares
 * total spent to total limit (null when total limit is 0).
 */
export function budgetSummary(budgets = [], transactions = [], { month } = {}) {
  const list = (Array.isArray(budgets) ? budgets : []).filter((b) => !month || b.month === month)
  const evaluated = list.map((b) => evaluateBudget(b, transactions))

  const totalLimit = evaluated.reduce((s, e) => s + (e.budget.limit ?? 0), 0)
  const totalSpent = evaluated.reduce((s, e) => s + e.spent, 0)
  const percent = totalLimit > 0 ? totalSpent / totalLimit : null
  return {
    month: month ?? evaluated[0]?.budget.month ?? null,
    budgets: evaluated,
    totalLimit,
    totalSpent,
    totalRemaining: totalLimit - totalSpent,
    percent,
    status: budgetStatus(percent === null ? (totalSpent > 0 ? Infinity : 0) : percent),
  }
}
