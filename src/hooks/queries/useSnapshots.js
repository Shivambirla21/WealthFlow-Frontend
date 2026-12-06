import { snapshots } from '../../api/snapshots.js'
import { queryKeys } from './queryKeys.js'
import { useListQuery } from './useResource.js'

// Snapshots are written by ensureSnapshot() (3.7), not by users —
// read-only query for now.
export function useSnapshots(options) {
  return useListQuery(snapshots, queryKeys.snapshots(), options)
}
