import { z } from 'zod'
import { idSchema } from './primitives.js'

export const categoryKindSchema = z.enum(['income', 'expense'])

export const categorySchema = z.object({
  id: idSchema,
  name: z.string().min(1),
  icon: z.string().optional(),
  color: z.string().optional(),
  kind: categoryKindSchema,
  archived: z.boolean(),
})
