import { localClient } from './client.js'
import { assetSchema } from '../domain/schemas/asset.js'

export const assets = localClient('assets', assetSchema, {
  defaults: { purchaseValue: 0, valuations: [], notes: '' },
})
