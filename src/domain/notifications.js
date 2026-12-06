import { addDays, addMonths } from '../utils/date.js'
import { accountBalances } from './balances.js'
import { budgetSummary } from './budgets.js'
import { cashFlowByCategory } from './cashFlow.js'
import { evaluateGoals } from './goals.js'
import { dueWithin, recurringStatus } from './recurring.js'

/*
 * notifications.js — derived notification feed (plan 4.11). Pure
 * functions: no React, no storage, no clock. `asOf` is an ISO date.
 *
 * The feed is DERIVED on every call — nothing is stored. Each item has
 * a stable `id` so read/dismiss state (notificationState records:
 * { id, read, dismissed }) can be persisted separately and merged via
 * applyNotificationState / visibleNotifications.
 *
 * Sources:
 *   budget           — budgets in 'near'/'over' status this month
 *   payment          — overdue or due within PAYMENT_DUE_SOON_DAYS
 *   goal             — goal completed, behind schedule, or far ahead
 *   large-transaction— expense above settings.largeTransactionThreshold
 *                      (paise; default LARGE_TXN_DEFAULT_PAISE)
 *   unusual-spending — category expense up ≥UNUSUAL_UP_PCT vs last month
 *                      with ≥UNUSUAL_UP_MIN_PAISE absolute delta
 *   system           — negative account balances, missing snapshot data
 *
 * Item shape: { id, type, severity, title, body, metric, action, date }
 */

export const PAYMENT_DUE_SOON_DAYS = 3
export const LARGE_TXN_DEFAULT_PAISE = 100000 // ₹1,000
export const UNUSUAL_UP_PCT = 0.3
export const UNUSUAL_UP_MIN_PAISE = 10000 // ₹100
export const LARGE_TXN_WINDOW_DAYS = 30

const SEVERITY_ORDER = { danger: 0, warning: 1, info: 2, success: 3 }

function asISO(value) {
  return typeof value === 'string' ? value.slice(0, 10) : null
}

function item(id, type, severity, title, body, { metric, action, date } = {}) {
  return { id, type, severity, title, body, metric, action, date }
}

function currentMonth(ctx) {
  return asISO(ctx.asOf)?.slice(0, 7) ?? null
}

function monthRange(monthKey) {
  const [y, m] = monthKey.split('-').map(Number)
  const last = new Date(y, m, 0).getDate()
  return {
    startDate: `${monthKey}-01`,
    endDate: `${monthKey}-${String(last).padStart(2, '0')}`,
  }
}

/* ---- sources ---- */

function budgetWarnings(ctx) {
  const month = currentMonth(ctx)
  if (!month) return []
  const cats = new Map((ctx.categories ?? []).map((c) => [c.id, c.name]))
  const summary = budgetSummary(ctx.budgets ?? [], ctx.transactions ?? [], { month })
  return summary.budgets
    .filter((b) => b.status !== 'ok')
    .map((b) => {
      const name = cats.get(b.budget.categoryId) ?? 'Budget'
      const over = b.status === 'over'
      return item(
        `budget-${b.status}-${b.budget.id}-${month}`,
        'budget',
        over ? 'danger' : 'warning',
        over ? `${name} budget exceeded` : `${name} budget near limit`,
        over
          ? `Spent ${b.spent} of ${b.budget.limit} for ${name} this month.`
          : `${Math.round((b.percent ?? 0) * 100)}% of the ${name} budget is used.`,
        {
          metric: { label: 'Used', value: b.percent },
          action: { label: 'View budgets', to: '/budgets' },
          date: asOf(ctx),
        },
      )
    })
}

function paymentNotices(ctx) {
  const asOf = asISO(ctx.asOf)
  if (!asOf) return []
  const out = []
  for (const r of ctx.recurring ?? []) {
    if (r.active === false) continue
    if (recurringStatus(r, { asOf }) === 'overdue') {
      out.push(
        item(
          `payment-overdue-${r.id}`,
          'payment',
          'danger',
          `${r.name} payment overdue`,
          `${r.amount} was due on ${r.nextDueDate}.`,
          {
            metric: { label: 'Amount', value: r.amount },
            action: { label: 'Open recurring', to: '/recurring' },
            date: asOf,
          },
        ),
      )
    }
  }
  for (const d of dueWithin(ctx.recurring ?? [], { asOf, days: PAYMENT_DUE_SOON_DAYS })) {
    if (d.status === 'overdue' || d.daysUntil < 0) continue
    out.push(
      item(
        `payment-due-${d.recurring.id}-${d.nextDue}`,
        'payment',
        'warning',
        `${d.recurring.name} due in ${d.daysUntil} day${d.daysUntil === 1 ? '' : 's'}`,
        `${d.recurring.amount} is due on ${d.nextDue}.`,
        {
          metric: { label: 'Amount', value: d.recurring.amount },
          action: { label: 'Open recurring', to: '/recurring' },
          date: asOf,
        },
      ),
    )
  }
  return out
}

function goalNotices(ctx) {
  const goals = evaluateGoals(ctx.goals ?? [], ctx.contributions ?? [], { asOf: ctx.asOf })
  const out = []
  for (const g of goals) {
    if (g.remaining === 0) {
      out.push(
        item(
          `goal-completed-${g.goal.id}`,
          'goal',
          'success',
          `${g.goal.name} goal reached`,
          `You have fully funded ${g.goal.name}.`,
          { action: { label: 'View goals', to: '/goals' }, date: asOf(ctx) },
        ),
      )
    } else if (g.status === 'behind') {
      out.push(
        item(
          `goal-behind-${g.goal.id}`,
          'goal',
          'warning',
          `${g.goal.name} is behind schedule`,
          `Projected completion ${g.projectedCompletion ?? 'is off track'} vs target ${g.goal.targetDate}.`,
          {
            metric: { label: 'Monthly needed', value: g.monthlyNeeded },
            action: { label: 'View goals', to: '/goals' },
            date: asOf(ctx),
          },
        ),
      )
    } else if (g.status === 'ahead') {
      out.push(
        item(
          `goal-ahead-${g.goal.id}`,
          'goal',
          'info',
          `${g.goal.name} is ahead of schedule`,
          `Projected completion ${g.projectedCompletion ?? ''} beats the ${g.goal.targetDate} target.`,
          { action: { label: 'View goals', to: '/goals' }, date: asOf(ctx) },
        ),
      )
    }
  }
  return out
}

function largeTransactions(ctx) {
  const asOf = asISO(ctx.asOf)
  if (!asOf) return []
  const threshold = ctx.settings?.largeTransactionThreshold ?? LARGE_TXN_DEFAULT_PAISE
  const windowStart = addDays(asOf, -LARGE_TXN_WINDOW_DAYS)
  const txns = (Array.isArray(ctx.transactions) ? ctx.transactions : []).filter(
    (t) =>
      t.type === 'expense' &&
      t.amount > threshold &&
      typeof t.date === 'string' &&
      t.date >= windowStart &&
      t.date <= asOf,
  )
  return txns.map((t) =>
    item(
      `large-txn-${t.id}`,
      'large-transaction',
      'info',
      `Large expense: ${t.merchant ?? t.notes ?? 'transaction'}`,
      `Spent ${t.amount} on ${t.date}, above your ${threshold} alert threshold.`,
      {
        metric: { label: 'Amount', value: t.amount },
        action: { label: 'View transactions', to: '/transactions' },
        date: t.date,
      },
    ),
  )
}

function unusualSpending(ctx) {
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
    if (prev <= 0 || delta < UNUSUAL_UP_MIN_PAISE) continue
    if (delta / prev < UNUSUAL_UP_PCT) continue
    out.push(
      item(
        `unusual-${key}-${month}`,
        'unusual-spending',
        'warning',
        `${row.name} spending jumped`,
        `${row.name} expenses rose ${Math.round((delta / prev) * 100)}% versus last month.`,
        {
          metric: { label: 'Increase', value: delta / prev },
          action: { label: 'View transactions', to: '/transactions' },
          date: asOf(ctx),
        },
      ),
    )
  }
  return out
}

function systemNotices(ctx) {
  const accounts = Array.isArray(ctx.accounts) ? ctx.accounts : []
  const txns = Array.isArray(ctx.transactions) ? ctx.transactions : []
  const balances = accountBalances(accounts, txns)
  const out = []
  for (const a of accounts) {
    if (a.archived) continue
    const bal = balances.get(a.id) ?? 0
    if (bal < 0) {
      out.push(
        item(
          `negative-balance-${a.id}`,
          'system',
          'danger',
          `${a.name} balance is negative`,
          `The derived balance for ${a.name} is below zero.`,
          {
            metric: { label: 'Balance', value: bal },
            action: { label: 'View accounts', to: '/dashboard' },
            date: asOf(ctx),
          },
        ),
      )
    }
  }
  return out
}

function asOf(ctx) {
  return asISO(ctx.asOf) ?? '1970-01-01'
}

export const NOTIFICATION_SOURCES = [
  budgetWarnings,
  paymentNotices,
  goalNotices,
  largeTransactions,
  unusualSpending,
  systemNotices,
]

/*
 * deriveNotifications(ctx) → feed sorted danger → warning → info →
 * success then by id. `dismissed` items are NOT filtered here — use
 * visibleNotifications for display.
 */
export function deriveNotifications(ctx) {
  const c = ctx && typeof ctx === 'object' ? ctx : {}
  const out = []
  for (const source of NOTIFICATION_SOURCES) {
    const result = source(c)
    if (Array.isArray(result)) out.push(...result)
  }
  return out.sort(
    (a, b) =>
      (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9) ||
      a.id.localeCompare(b.id),
  )
}

/*
 * applyNotificationState(feed, states) → feed items annotated with
 * { read, dismissed } from stored notificationState records ({id, read,
 * dismissed}); unknown ids simply have no state.
 */
export function applyNotificationState(feed = [], states = []) {
  const byId = new Map((Array.isArray(states) ? states : []).map((s) => [s.id, s]))
  return (Array.isArray(feed) ? feed : []).map((n) => {
    const s = byId.get(n.id)
    return { ...n, read: s?.read ?? false, dismissed: s?.dismissed ?? false }
  })
}

/* visible = not dismissed; unread first is a UI concern. */
export function visibleNotifications(feed = [], states = []) {
  return applyNotificationState(feed, states).filter((n) => !n.dismissed)
}
