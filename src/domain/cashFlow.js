import { addMonths, endOfMonth, startOfMonth } from '../utils/date.js'
import { periodTotals } from './balances.js'

/*
 * cashFlow.js — income, expenses, net and savings rate over periods,
 * per-category breakdowns and monthly series (plan 4.2). Pure
 * functions: no React, no storage, no clock. All money is integer
 * paise; transfers never count as income or expense.
 */

export function savingsRate(income, expense) {
  if (!Number.isFinite(income) || income <= 0) return null
  return (income - expense) / income
}

/*
 * cashFlowSummary(transactions, { startDate, endDate }) →
 *   { income, expense, net, savingsRate }
 * Inclusive ISO date bounds; omit either to leave that side open.
 */
export function cashFlowSummary(transactions, range = {}) {
  const { income, expense } = periodTotals(transactions ?? [], range)
  return {
    income,
    expense,
    net: income - expense,
    savingsRate: savingsRate(income, expense),
  }
}

function inRange(date, { startDate, endDate } = {}) {
  if (startDate && date < startDate) return false
  if (endDate && date > endDate) return false
  return true
}

/*
 * cashFlowByCategory(transactions, categories, range) →
 *   [{ categoryId, name, kind, income, expense, net }]
 * sorted by total movement (income + expense) descending. Transactions
 * with no/unknown categoryId land under 'uncategorized'. Only
 * income/expense transactions count — transfers are excluded.
 */
export function cashFlowByCategory(transactions = [], categories = [], range = {}) {
  const names = new Map((Array.isArray(categories) ? categories : []).map((c) => [c.id, c]))
  const rows = new Map()

  const rowFor = (categoryId) => {
    if (!rows.has(categoryId)) {
      const cat = names.get(categoryId)
      rows.set(categoryId, {
        categoryId: categoryId ?? null,
        name: cat?.name ?? 'Uncategorized',
        kind: cat?.kind ?? null,
        income: 0,
        expense: 0,
        net: 0,
      })
    }
    return rows.get(categoryId)
  }

  for (const t of Array.isArray(transactions) ? transactions : []) {
    if (t.type === 'transfer' || !inRange(t.date, range)) continue
    const row = rowFor(t.categoryId ?? null)
    if (t.type === 'income') row.income += t.amount
    else row.expense += t.amount
    row.net = row.income - row.expense
  }

  return [...rows.values()].sort((a, b) => b.income + b.expense - (a.income + a.expense))
}

/*
 * monthlySeries(transactions, { months = 6, endDate }) →
 *   [{ month: 'YYYY-MM', startDate, endDate, income, expense, net,
 *      savingsRate }]
 * `months` consecutive calendar months ending at `endDate` (inclusive).
 * When endDate is omitted it defaults to the latest transaction date;
 * with no transactions the result is empty. Month boundaries follow
 * startOfMonth/endOfMonth so leap years and short months are handled.
 */
export function monthlySeries(transactions = [], { months = 6, endDate } = {}) {
  const list = Array.isArray(transactions) ? transactions : []
  const lastDate = endDate ?? list.reduce((max, t) => (t.date && t.date > max ? t.date : max), '')
  if (!lastDate || !Number.isFinite(months) || months <= 0) return []

  const count = Math.floor(months)
  const firstMonthStart = startOfMonth(addMonths(lastDate, -(count - 1)))

  const buckets = new Map()
  for (let i = 0; i < count; i += 1) {
    const monthStart = addMonths(firstMonthStart, i)
    const monthEnd = endOfMonth(monthStart)
    buckets.set(monthStart.slice(0, 7), {
      month: monthStart.slice(0, 7),
      startDate: monthStart,
      endDate: monthEnd,
      income: 0,
      expense: 0,
      net: 0,
      savingsRate: null,
    })
  }

  for (const t of list) {
    if (t.type === 'transfer') continue
    const bucket = buckets.get(t.date?.slice(0, 7))
    if (!bucket) continue
    if (t.type === 'income') bucket.income += t.amount
    else bucket.expense += t.amount
  }

  return [...buckets.values()]
    .sort((a, b) => (a.month < b.month ? -1 : 1))
    .map((b) => ({
      ...b,
      net: b.income - b.expense,
      savingsRate: savingsRate(b.income, b.expense),
    }))
}
