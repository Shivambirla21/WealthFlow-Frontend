import { z } from 'zod'
import { idSchema, isoDateSchema, nonNegativePaiseSchema } from './primitives.js'

export const assetCategorySchema = z.enum([
  'cash',
  'bank',
  'investment',
  'property',
  'vehicle',
  'other',
])

export const valuationSchema = z.object({
  date: isoDateSchema,
  value: nonNegativePaiseSchema,
})

export const assetSchema = z.object({
  id: idSchema,
  name: z.string().min(1),
  category: assetCategorySchema,
  currentValue: nonNegativePaiseSchema,
  purchaseValue: nonNegativePaiseSchema,
  purchaseDate: isoDateSchema,
  valuations: z.array(valuationSchema),
  notes: z.string().optional(),
})
