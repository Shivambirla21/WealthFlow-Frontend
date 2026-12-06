import { localClient } from './client.js'
import { snapshotSchema } from '../domain/schemas/snapshot.js'

export const snapshots = localClient('snapshots', snapshotSchema)
