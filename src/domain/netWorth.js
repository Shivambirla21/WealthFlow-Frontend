import { accountBalances } from './balances.js'

/*
 * netWorth.js — net worth totals, period change and snapshot history
 * (plan 3.7/4.1). Pure functions.
 *
 * assets side = Σ asset.currentValue + Σ account balances + Σ holding
 *               value (quantity × currentPrice, rounded to paise)
 * liabilities  = Σ liability.balance
 * netWorth     = assets − liabilities
 */

export function assetTotal(assets) {
  return (Array.isArray(assets) ? assets : []).reduce((sum, a) => sum + (a.currentValue ?? 0), 0)
}

export function liabilityTotal(liabilities) {
  return (Array.isArray(liabilities) ? liabilities : []).reduce(
    (sum, l) => sum + (l.balance ?? 0),
    0,
  )
}

// quantity × currentPrice can be fractional paise — rounded once here.
export function holdingsTotalValue(holdings) {
  return (Array.isArray(holdings) ? holdings : []).reduce(
    (sum, h) => sum + Math.round((h.quantity ?? 0) * (h.currentPrice ?? 0)),
    0,
  )
}

export function accountsTotalValue(accounts, transactions) {
  const balances = accountBalances(
    Array.isArray(accounts) ? accounts : [],
    Array.isArray(transactions) ? transactions : [],
  )
  return [...balances.values()].reduce((sum, v) => sum + v, 0)
}

export function computeNetWorth({
  accounts = [],
  transactions = [],
  assets = [],
  liabilities = [],
  holdings = [],
} = {}) {
  const assetsSide =
    assetTotal(assets) + accountsTotalValue(accounts, transactions) + holdingsTotalValue(holdings)
  const liabilitiesSide = liabilityTotal(liabilities)
  return {
    assets: assetsSide,
    liabilities: liabilitiesSide,
    netWorth: assetsSide - liabilitiesSide,
  }
}

/*
 * Snapshot history — one row per day from ensureSnapshot(). Input order
 * is not trusted; output is sorted ascending by ISO date.
 */
export function snapshotHistory(snapshots) {
  return [...(Array.isArray(snapshots) ? snapshots : [])]
    .filter((s) => s && typeof s.date === 'string')
    .map((s) => ({
      date: s.date,
      assets: s.assets ?? 0,
      liabilities: s.liabilities ?? 0,
      netWorth: s.netWorth ?? 0,
    }))
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
}

// Latest snapshot on or before `date` in an already-sorted history.
export function snapshotValueAtOrBefore(history, date) {
  let result = null
  for (const snap of history) {
    if (snap.date <= date) result = snap
    else break
  }
  return result
}

// Earliest snapshot on or after `date`.
export function snapshotValueAtOrAfter(history, date) {
  return history.find((snap) => snap.date >= date) ?? null
}

/*
 * netWorthChange(history, { startDate, endDate }) — net worth movement
 * between two dates. Boundary values come from the nearest snapshot on
 * or before each date (falling back to the earliest snapshot when the
 * range starts before the first record). Returns null when there is no
 * data on either side. changePercent is null when the start value is 0.
 */
export function netWorthChange(snapshots = [], { startDate, endDate } = {}) {
  const history = snapshotHistory(snapshots)
  if (!history.length || !startDate || !endDate) return null

  const start =
    snapshotValueAtOrBefore(history, startDate) ?? snapshotValueAtOrAfter(history, startDate)
  const end = snapshotValueAtOrBefore(history, endDate) ?? snapshotValueAtOrAfter(history, endDate)
  if (!start || !end) return null

  const change = end.netWorth - start.netWorth
  return {
    startDate: start.date,
    endDate: end.date,
    startNetWorth: start.netWorth,
    endNetWorth: end.netWorth,
    change,
    changePercent: start.netWorth !== 0 ? change / start.netWorth : null,
  }
}
