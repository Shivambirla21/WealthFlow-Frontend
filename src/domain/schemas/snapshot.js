import { z } from 'zod'
import { idSchema, isoDateSchema, paiseSchema } from './primitives.js'

export const snapshotSchema = z.object({
  // Optional so date-keyed upserts (one snapshot per day) can update in place.
  id: idSchema.optional(),
  date: isoDateSchema,
  assets: paiseSchema,
  liabilities: paiseSchema,
  netWorth: paiseSchema,
})
