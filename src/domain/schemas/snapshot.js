import { z } from 'zod'
import { isoDateSchema, paiseSchema } from './primitives.js'

export const snapshotSchema = z.object({
  date: isoDateSchema,
  assets: paiseSchema,
  liabilities: paiseSchema,
  netWorth: paiseSchema,
})
