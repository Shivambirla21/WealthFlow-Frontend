/*
 * investments.js — portfolio math (plan 4.6). Pure functions: no React,
 * no storage, no clock. Money is integer paise.
 *
 * A holding is { id, name, assetClass, quantity, avgPrice,
 * currentPrice }. Quantity may be fractional (MF units); value and
 * invested are rounded to paise once per holding.
 */

const round = (n) => Math.round(n)

export function holdingValue(holding) {
  return round((holding.quantity ?? 0) * (holding.currentPrice ?? 0))
}

export function holdingInvested(holding) {
  return round((holding.quantity ?? 0) * (holding.avgPrice ?? 0))
}

export function holdingGain(holding) {
  return holdingValue(holding) - holdingInvested(holding)
}

// Gain as a fraction of invested; null when nothing was invested.
export function holdingReturnPct(holding) {
  const invested = holdingInvested(holding)
  return invested > 0 ? holdingGain(holding) / invested : null
}

/*
 * holdingDetails(holdings) → per-holding rows:
 *   [{ id, name, assetClass, quantity, value, invested, gain,
 *      returnPct }]
 * Input order is preserved.
 */
export function holdingDetails(holdings = []) {
  const list = Array.isArray(holdings) ? holdings : []
  return list.map((h) => ({
    id: h.id,
    name: h.name,
    assetClass: h.assetClass,
    quantity: h.quantity ?? 0,
    value: holdingValue(h),
    invested: holdingInvested(h),
    gain: holdingGain(h),
    returnPct: holdingReturnPct(h),
  }))
}

/*
 * portfolioSummary(holdings) →
 *   { totalValue, totalInvested, totalGain, returnPct, count }
 * returnPct is null when totalInvested is 0.
 */
export function portfolioSummary(holdings = []) {
  const details = holdingDetails(holdings)
  const totalValue = details.reduce((s, d) => s + d.value, 0)
  const totalInvested = details.reduce((s, d) => s + d.invested, 0)
  const totalGain = totalValue - totalInvested
  return {
    totalValue,
    totalInvested,
    totalGain,
    returnPct: totalInvested > 0 ? totalGain / totalInvested : null,
    count: details.length,
  }
}

/*
 * allocationByAssetClass(holdings) →
 *   [{ assetClass, value, percent }] sorted by value descending.
 * percent is a fraction of total portfolio value (0–1); null only
 * appears via returnPct-style guards — here empty input yields [].
 */
export function allocationByAssetClass(holdings = []) {
  const byClass = new Map()
  for (const h of Array.isArray(holdings) ? holdings : []) {
    const cls = h.assetClass ?? 'other'
    byClass.set(cls, (byClass.get(cls) ?? 0) + holdingValue(h))
  }
  const total = [...byClass.values()].reduce((s, v) => s + v, 0)
  return [...byClass.entries()]
    .map(([assetClass, value]) => ({
      assetClass,
      value,
      percent: total > 0 ? value / total : 0,
    }))
    .sort((a, b) => b.value - a.value || a.assetClass.localeCompare(b.assetClass))
}
