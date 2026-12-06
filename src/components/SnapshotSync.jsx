import { useSnapshotSync } from '../hooks/useSnapshotSync.js'

// Renderless component: mounts the snapshot sync effect inside
// QueryClientProvider.
export default function SnapshotSync() {
  useSnapshotSync()
  return null
}
