import { z } from 'zod'
import { idSchema, monthKeySchema, nonNegativePaiseSchema } from './primitives.js'

export const budgetSchema = z.object({
  id: idSchema,
  month: monthKeySchema,
  categoryId: idSchema,
  limit: nonNegativePaiseSchema,
})
