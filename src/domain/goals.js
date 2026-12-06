import { addMonths, monthsBetween } from '../utils/date.js'

/*
 * goals.js — goal progress and projections (plan 4.4). Pure functions:
 * no React, no storage, no clock. Money is integer paise; `asOf` is an
 * ISO date supplied by the caller (src/utils/clock.js today()).
 *
 * Status:
 *   ahead    — projected completion month is before the target month,
 *              or the goal is already fully funded
 *   on-track — projected completion lands in the target month
 *   behind   — projected completion is after the target month, or the
 *              goal has no contribution path
 */

function asISODate(value) {
  return typeof value === 'string' ? value.slice(0, 10) : null
}

// Contributions for one goal, summed. Undated/malformed rows ignored.
export function goalSaved(goalId, contributions = []) {
  const list = Array.isArray(contributions) ? contributions : []
  return list.reduce((sum, c) => (c.goalId === goalId ? sum + (c.amount ?? 0) : sum), 0)
}

function resolveAsOf(goal, contributions, asOf) {
  if (asOf) return asISODate(asOf)
  const dates = (Array.isArray(contributions) ? contributions : [])
    .filter((c) => c.goalId === goal.id)
    .map((c) => asISODate(c.date))
    .filter(Boolean)
  const created = asISODate(goal.createdAt)
  if (created) dates.push(created)
  return dates.sort().at(-1) ?? null
}

/*
 * evaluateGoal(goal, contributions, { asOf }) →
 *   { goal, saved, target, remaining, percent, monthsRemaining,
 *     monthlyNeeded, projectedCompletion, status }
 *
 * - saved: Σ contributions for the goal
 * - percent: saved / targetAmount (may exceed 1)
 * - monthsRemaining: whole months from asOf to targetDate, min 0
 * - monthlyNeeded: ceil(remaining / max(monthsRemaining, 1)) — what must
 *   be added per month to hit the target date; when the date has passed
 *   it equals the full remaining amount
 * - projectedCompletion: asOf + ceil(remaining / monthlyContribution)
 *   months; null when monthlyContribution is 0 and money is still owed
 * - status: 'ahead' | 'on-track' | 'behind'
 */
export function evaluateGoal(goal, contributions = [], { asOf } = {}) {
  const target = goal.targetAmount ?? 0
  const saved = goalSaved(goal.id, contributions)
  const remaining = Math.max(0, target - saved)
  const percent = target > 0 ? saved / target : null

  const today = resolveAsOf(goal, contributions, asOf)
  const targetDate = asISODate(goal.targetDate)
  const monthsRemaining = today && targetDate ? Math.max(0, monthsBetween(today, targetDate)) : null

  const monthlyNeeded =
    monthsRemaining === null
      ? null
      : remaining === 0
        ? 0
        : Math.ceil(remaining / Math.max(monthsRemaining, 1))

  const monthly = goal.monthlyContribution ?? 0
  let projectedCompletion = null
  if (remaining === 0) {
    projectedCompletion = today
  } else if (monthly > 0 && today) {
    projectedCompletion = addMonths(today, Math.ceil(remaining / monthly))
  }

  let status = 'behind'
  if (remaining === 0) {
    status = 'ahead'
  } else if (projectedCompletion && targetDate) {
    const projMonth = projectedCompletion.slice(0, 7)
    const targetMonth = targetDate.slice(0, 7)
    if (projMonth < targetMonth) status = 'ahead'
    else if (projMonth === targetMonth) status = 'on-track'
  }

  return {
    goal,
    saved,
    target,
    remaining,
    percent,
    monthsRemaining,
    monthlyNeeded,
    projectedCompletion,
    status,
  }
}

/*
 * evaluateGoals(goals, contributions, { asOf }) → evaluated goals
 * sorted by targetDate ascending (undated last). Empty input → [].
 */
export function evaluateGoals(goals = [], contributions = [], { asOf } = {}) {
  const list = Array.isArray(goals) ? goals : []
  return list
    .map((g) => evaluateGoal(g, contributions, { asOf }))
    .sort((a, b) => {
      const da = asISODate(a.goal.targetDate) ?? '9999-12-31'
      const db = asISODate(b.goal.targetDate) ?? '9999-12-31'
      return da < db ? -1 : da > db ? 1 : 0
    })
}
