import { accounts } from '../../api/accounts.js'
import { assets } from '../../api/assets.js'
import { budgets } from '../../api/budgets.js'
import { categories } from '../../api/categories.js'
import { contributions, goals } from '../../api/goals.js'
import { holdings } from '../../api/holdings.js'
import { insights, notifications } from '../../api/notifications.js'
import { recurring } from '../../api/recurring.js'
import { liabilities } from '../../api/liabilities.js'
import { snapshots } from '../../api/snapshots.js'
import { transactions } from '../../api/transactions.js'
import { buildSampleData } from './seed.js'

/*
 * index.js — sample-data loader (plan 3.8). Only Onboarding and Settings
 * may call loadSampleData(); no other code should.
 *
 * loadSampleData({ replace = true }) clears every data collection
 * (settings and auth are untouched) then writes the deterministic
 * Indian demo dataset. Snapshots are cleared too — ensureSnapshot()
 * rebuilds today's row from the fresh data.
 */

const COLLECTIONS = [
  accounts,
  categories,
  transactions,
  budgets,
  goals,
  contributions,
  assets,
  liabilities,
  holdings,
  recurring,
  snapshots,
  notifications,
  insights,
]

async function clearCollection(client) {
  const all = await client.list()
  await Promise.all(all.filter((item) => item.id).map((item) => client.remove(item.id)))
}

export async function loadSampleData({ replace = true } = {}) {
  if (replace) {
    await Promise.all(COLLECTIONS.map(clearCollection))
  }

  const data = buildSampleData()
  const summary = {}

  for (const [key, client] of [
    ['categories', categories],
    ['accounts', accounts],
    ['transactions', transactions],
    ['budgets', budgets],
    ['goals', goals],
    ['contributions', contributions],
    ['assets', assets],
    ['liabilities', liabilities],
    ['holdings', holdings],
    ['recurring', recurring],
  ]) {
    summary[key] = 0
    for (const item of data[key]) {
      // Strip our local ids — the client assigns fresh ones.
      const input = { ...item }
      delete input.id
      await client.create(input)
      summary[key] += 1
    }
  }

  return summary
}
