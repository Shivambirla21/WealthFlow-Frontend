import { addMonths, endOfMonth, parseISODate, startOfMonth, toISODate } from '../utils/date.js'

/*
 * periods.js — global period presets (plan 5.4). Pure functions; `asOf`
 * is an ISO date injected by the caller (no clock access here).
 *
 * Preset keys are stored in the URL as ?period=<key>; 'custom' ranges
 * use ?period=custom&from=YYYY-MM-DD&to=YYYY-MM-DD.
 */

export const PERIODS = [
  { key: 'today', label: 'Today' },
  { key: 'week', label: 'This week' },
  { key: 'month', label: 'This month' },
  { key: 'last-month', label: 'Last month' },
  { key: 'quarter', label: 'Quarter' },
  { key: 'year', label: 'Year' },
  { key: 'custom', label: 'Custom' },
]

const KEY_SET = new Set(PERIODS.map((p) => p.key))

export function isPeriodKey(value) {
  return typeof value === 'string' && KEY_SET.has(value)
}

function iso(d) {
  return toISODate(d)
}

// Monday-start week containing asOf.
function weekRange(asOf) {
  const d = parseISODate(asOf)
  const dow = (d.getDay() + 6) % 7 // Mon=0 … Sun=6
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate() - dow)
  const end = new Date(d.getFullYear(), d.getMonth(), d.getDate() - dow + 6)
  return { startDate: iso(start), endDate: iso(end) }
}

function quarterRange(asOf) {
  const d = parseISODate(asOf)
  const qStartMonth = Math.floor(d.getMonth() / 3) * 3
  const start = new Date(d.getFullYear(), qStartMonth, 1)
  const end = new Date(d.getFullYear(), qStartMonth + 3, 0)
  return { startDate: iso(start), endDate: iso(end) }
}

function yearRange(asOf) {
  const year = asOf.slice(0, 4)
  return { startDate: `${year}-01-01`, endDate: `${year}-12-31` }
}

/*
 * resolvePeriod(key, asOf, custom) → { key, label, startDate, endDate }
 * or null for unknown keys / incomplete custom ranges.
 * `custom` is { from, to } ISO dates; both required for 'custom'.
 */
export function resolvePeriod(key, asOf, custom = {}) {
  if (!isPeriodKey(key) || typeof asOf !== 'string' || asOf.length < 10) return null
  const def = PERIODS.find((p) => p.key === key)
  let range
  switch (key) {
    case 'today':
      range = { startDate: asOf, endDate: asOf }
      break
    case 'week':
      range = weekRange(asOf)
      break
    case 'month':
      range = { startDate: startOfMonth(asOf), endDate: endOfMonth(asOf) }
      break
    case 'last-month': {
      const prev = addMonths(asOf, -1)
      range = { startDate: startOfMonth(prev), endDate: endOfMonth(prev) }
      break
    }
    case 'quarter':
      range = quarterRange(asOf)
      break
    case 'year':
      range = yearRange(asOf)
      break
    case 'custom': {
      const { from, to } = custom
      if (typeof from !== 'string' || typeof to !== 'string' || from > to) return null
      range = { startDate: from, endDate: to }
      break
    }
    default:
      return null
  }
  return { key, label: def.label, ...range }
}
