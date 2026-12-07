import { addDays, addMonths, daysBetween } from '../utils/date.js'

/*
 * recurring.js — recurring payment math (plan 4.7). Pure functions:
 * no React, no storage, no clock. Money is integer paise; `asOf` is an
 * ISO date supplied by the caller.
 *
 * Semantics (documented):
 * - monthlyEquivalent: monthly → amount; yearly → amount/12; weekly →
 *   amount×52/12, rounded to whole paise.
 * - effectiveNextDue rolls `nextDueDate` forward by whole billing
 *   periods until it is >= asOf. Inactive recurrings have no upcoming
 *   payment → null.
 * - status: a history payment covers the first occurrence on or after
 *   its date, so the stored nextDueDate is 'paid' when a payment date
 *   falls in (nextDueDate − one period, nextDueDate]. 'overdue' when
 *   nextDueDate is in the past and unpaid; otherwise 'upcoming'.
 *   Inactive → null.
 */

export function monthlyEquivalent(amount, billing) {
  const a = amount ?? 0
  if (billing === 'yearly') return Math.round(a / 12)
  if (billing === 'weekly') return Math.round((a * 52) / 12)
  return a // 'monthly' and anything else
}

export function totalMonthlyRecurring(recurring = []) {
  const list = Array.isArray(recurring) ? recurring : []
  return list
    .filter((r) => r.active !== false)
    .reduce((sum, r) => sum + monthlyEquivalent(r.amount, r.billing), 0)
}

export function shiftOccurrence(date, billing, periods) {
  if (billing === 'weekly') return addDays(date, 7 * periods)
  if (billing === 'yearly') return addMonths(date, 12 * periods)
  return addMonths(date, periods) // monthly
}

function asISO(value) {
  return typeof value === 'string' ? value.slice(0, 10) : null
}

/*
 * effectiveNextDue(recurring, { asOf }) → ISO date or null.
 * Rolls nextDueDate forward until >= asOf; null for inactive items or
 * missing dates.
 */
export function effectiveNextDue(recurring, { asOf } = {}) {
  if (!recurring || recurring.active === false) return null
  const stored = asISO(recurring.nextDueDate)
  const today = asISO(asOf)
  if (!stored || !today) return stored
  let due = stored
  let guard = 0
  while (due < today && guard < 1000) {
    due = shiftOccurrence(due, recurring.billing, 1)
    guard += 1
  }
  return due
}

/*
 * recurringStatus(recurring, { asOf }) → 'paid' | 'overdue' |
 * 'upcoming' | null (inactive).
 */
export function recurringStatus(recurring, { asOf } = {}) {
  if (!recurring || recurring.active === false) return null
  const today = asISO(asOf)
  const stored = asISO(recurring.nextDueDate)
  if (!stored || !today) return 'upcoming'

  // A payment covers the first occurrence on/after its date, i.e. it
  // pays the stored due iff its date lies in (due − period, due].
  const windowStart = shiftOccurrence(stored, recurring.billing, -1)
  const history = Array.isArray(recurring.history) ? recurring.history : []
  const paid = history.some((h) => {
    const d = asISO(h.date)
    return d && d > windowStart && d <= stored
  })
  if (paid) return 'paid'

  if (stored < today) return 'overdue'
  return 'upcoming'
}

/*
 * dueWithin(recurringList, { asOf, days = 7 }) →
 *   [{ recurring, nextDue, daysUntil, status }]
 * sorted by nextDue ascending. `nextDue`/`daysUntil` use the stored
 * nextDueDate so overdue bills show negative daysUntil; items already
 * paid for their upcoming occurrence are excluded. Inactive excluded.
 */
export function dueWithin(recurringList = [], { asOf, days = 7 } = {}) {
  const today = asISO(asOf)
  if (!today || !Number.isFinite(days)) return []
  const list = Array.isArray(recurringList) ? recurringList : []
  return list
    .map((r) => {
      if (!r || r.active === false) return null
      const nextDue = asISO(r.nextDueDate)
      if (!nextDue) return null
      const status = recurringStatus(r, { asOf: today })
      if (status === 'paid') return null
      const daysUntil = daysBetween(today, nextDue)
      if (daysUntil > days) return null
      return { recurring: r, nextDue, daysUntil, status }
    })
    .filter(Boolean)
    .sort((a, b) => a.daysUntil - b.daysUntil)
}

/*
 * recurringCalendar(recurringList, { asOf, days = 42 }) →
 *   { 'YYYY-MM-DD': [{ recurring, occurrence }] } for every occurrence
 *   in [asOf, asOf + days]. Occurrences step by billing period from the
 *   first effective due date. Inactive items excluded.
 */
export function recurringCalendar(recurringList = [], { asOf, days = 42 } = {}) {
  const today = asISO(asOf)
  if (!today || !Number.isFinite(days) || days < 0) return {}
  const end = addDays(today, days)
  const calendar = {}

  for (const r of Array.isArray(recurringList) ? recurringList : []) {
    let occurrence = effectiveNextDue(r, { asOf: today })
    let guard = 0
    while (occurrence && occurrence <= end && guard < 500) {
      ;(calendar[occurrence] ??= []).push({ recurring: r, occurrence })
      occurrence = shiftOccurrence(occurrence, r.billing, 1)
      guard += 1
    }
  }
  return calendar
}
