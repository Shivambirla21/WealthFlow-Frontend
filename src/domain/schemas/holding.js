import { z } from 'zod'
import { idSchema, isoDateTimeSchema, paiseSchema } from './primitives.js'

export const assetClassSchema = z.enum([
  'equity',
  'mutual-fund',
  'debt',
  'gold',
  'real-estate',
  'crypto',
  'cash',
])

export const holdingSchema = z.object({
  id: idSchema,
  name: z.string().min(1),
  assetClass: assetClassSchema,
  quantity: z.number(),
  avgPrice: paiseSchema,
  currentPrice: paiseSchema,
  priceUpdatedAt: isoDateTimeSchema.nullable().optional(),
})
