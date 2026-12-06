/*
 * balances.js — derived financial rules (D2, plan 3.6). Pure functions,
 * no React, no storage, no clock.
 *
 * - Account balance = openingBalance + Σ transactions (never stored).
 * - A transfer moves `amount` from accountId to toAccountId and is
 *   excluded from income/expense totals.
 */

export function accountBalancePaise(account, transactions) {
  let balance = account.openingBalance ?? 0
  for (const t of transactions) {
    if (t.accountId === account.id) {
      if (t.type === 'income') balance += t.amount
      else balance -= t.amount // expense and transfer both decrease
    }
    if (t.type === 'transfer' && t.toAccountId === account.id) {
      balance += t.amount
    }
  }
  return balance
}

export function accountBalances(accounts, transactions) {
  const balances = new Map()
  for (const account of accounts) {
    balances.set(account.id, accountBalancePaise(account, transactions))
  }
  return balances
}

// Income and expense totals in paise over an optional ISO date range.
// Transfers are excluded on both sides.
export function periodTotals(transactions, { startDate, endDate } = {}) {
  let income = 0
  let expense = 0
  for (const t of transactions) {
    if (t.type === 'transfer') continue
    if (startDate && t.date < startDate) continue
    if (endDate && t.date > endDate) continue
    if (t.type === 'income') income += t.amount
    else expense += t.amount
  }
  return { income, expense }
}

export function accountHasTransactions(accountId, transactions) {
  return transactions.some((t) => t.accountId === accountId || t.toAccountId === accountId)
}

// Deleting an account with history archives it instead (plan 3.6).
export function shouldArchiveAccount(accountId, transactions) {
  return accountHasTransactions(accountId, transactions)
}
