// ISO date helpers. All dates are 'YYYY-MM-DD' strings handled in local
// time — parsing is manual so timezones never shift the day.

function parts(iso) {
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number)
  return { y, m, d }
}

export function toISODate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseISODate(iso) {
  const { y, m, d } = parts(iso)
  return new Date(y, m - 1, d)
}

function fromParts(y, m, d) {
  return toISODate(new Date(y, m - 1, d))
}

export function addDays(iso, days) {
  const date = parseISODate(iso)
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

export function addMonths(iso, months) {
  const { y, m, d } = parts(iso)
  const target = new Date(y, m - 1 + months, 1)
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  return fromParts(target.getFullYear(), target.getMonth() + 1, Math.min(d, lastDay))
}

export function startOfMonth(iso) {
  const { y, m } = parts(iso)
  return fromParts(y, m, 1)
}

export function endOfMonth(iso) {
  const { y, m } = parts(iso)
  const lastDay = new Date(y, m, 0).getDate()
  return fromParts(y, m, lastDay)
}

export function daysBetween(fromISO, toISO) {
  const ms = parseISODate(toISO) - parseISODate(fromISO)
  return Math.round(ms / 86400000)
}

export function isSameMonth(aISO, bISO) {
  const a = parts(aISO)
  const b = parts(bISO)
  return a.y === b.y && a.m === b.m
}

// Whole calendar months from `fromISO` to `toISO` (negative if `to` is
// earlier). Day-of-month is honoured: 2026-01-31 → 2026-02-28 is 0
// months because Feb 28 is before the 31st.
export function monthsBetween(fromISO, toISO) {
  const a = parts(fromISO)
  const b = parts(toISO)
  let months = (b.y - a.y) * 12 + (b.m - a.m)
  if (b.d < a.d) months -= 1
  return months
}

export function formatDate(iso, options) {
  return parseISODate(iso).toLocaleDateString('en-IN', options)
}
