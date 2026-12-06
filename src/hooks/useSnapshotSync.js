import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { ensureSnapshot } from '../api/snapshots.js'

const DEBOUNCE_MS = 1000

/*
 * useSnapshotSync — keeps today's net-worth snapshot fresh (plan 3.7).
 * Runs once on mount, then re-runs (debounced) whenever any query cache
 * entry changes, i.e. after data mutations settle.
 */
export function useSnapshotSync() {
  const qc = useQueryClient()

  useEffect(() => {
    ensureSnapshot().catch(() => {})

    let timer
    const unsubscribe = qc.getQueryCache().subscribe(() => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        ensureSnapshot().catch(() => {})
      }, DEBOUNCE_MS)
    })

    return () => {
      unsubscribe()
      clearTimeout(timer)
    }
  }, [qc])
}
