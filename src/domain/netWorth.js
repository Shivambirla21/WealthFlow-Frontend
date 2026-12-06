import { accountBalances } from './balances.js'

/*
 * netWorth.js — net worth totals (plan 3.7/4.1). Pure functions.
 *
 * assets side = Σ asset.currentValue + Σ account balances + Σ holding
 *               value (quantity × currentPrice, rounded to paise)
 * liabilities  = Σ liability.balance
 * netWorth     = assets − liabilities
 */
export function computeNetWorth({
  accounts = [],
  transactions = [],
  assets = [],
  liabilities = [],
  holdings = [],
} = {}) {
  const assetsValue = assets.reduce((sum, a) => sum + (a.currentValue ?? 0), 0)
  const balances = accountBalances(accounts, transactions)
  const accountsValue = [...balances.values()].reduce((sum, v) => sum + v, 0)
  const holdingsValue = holdings.reduce(
    (sum, h) => sum + Math.round((h.quantity ?? 0) * (h.currentPrice ?? 0)),
    0,
  )
  const liabilitiesValue = liabilities.reduce((sum, l) => sum + (l.balance ?? 0), 0)

  const assetsTotal = assetsValue + accountsValue + holdingsValue
  return {
    assets: assetsTotal,
    liabilities: liabilitiesValue,
    netWorth: assetsTotal - liabilitiesValue,
  }
}
