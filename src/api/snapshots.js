import { localClient } from './client.js'
import { accounts } from './accounts.js'
import { transactions } from './transactions.js'
import { assets } from './assets.js'
import { liabilities } from './liabilities.js'
import { holdings } from './holdings.js'
import { snapshotSchema } from '../domain/schemas/snapshot.js'
import { computeNetWorth } from '../domain/netWorth.js'
import { today } from '../utils/clock.js'

export const snapshots = localClient('snapshots', snapshotSchema)

/*
 * ensureSnapshot() — writes today's net-worth snapshot (plan 3.7).
 * One snapshot per day; the last write wins, so repeated calls upsert
 * the same date with freshly computed totals.
 */
async function writeSnapshot() {
  const [accountList, txnList, assetList, liabilityList, holdingList, existing] = await Promise.all(
    [
      accounts.list(),
      transactions.list(),
      assets.list(),
      liabilities.list(),
      holdings.list(),
      snapshots.list(),
    ],
  )

  const date = today()
  const totals = computeNetWorth({
    accounts: accountList,
    transactions: txnList,
    assets: assetList,
    liabilities: liabilityList,
    holdings: holdingList,
  })
  const data = { date, ...totals }

  const sameDay = existing.filter((s) => s.date === date && s.id)
  // Keep one row per day: update the first, drop any duplicates.
  for (const dup of sameDay.slice(1)) await snapshots.remove(dup.id)
  if (sameDay.length > 0) return snapshots.update(sameDay[0].id, data)
  return snapshots.create(data)
}

// Calls are serialized — overlapping invocations (mount + debounced
// cache events) must not race into duplicate same-day rows.
let chain = Promise.resolve()
export function ensureSnapshot() {
  const run = chain.then(writeSnapshot)
  chain = run.catch(() => {})
  return run
}
