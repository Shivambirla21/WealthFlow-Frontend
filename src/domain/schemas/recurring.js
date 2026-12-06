import { z } from 'zod'
import { idSchema, isoDateSchema, paiseSchema } from './primitives.js'

export const billingSchema = z.enum(['monthly', 'yearly', 'weekly'])

export const recurringHistoryEntrySchema = z.object({
  date: isoDateSchema,
  amount: paiseSchema,
  note: z.string().optional(),
})

export const recurringSchema = z.object({
  id: idSchema,
  name: z.string().min(1),
  categoryId: idSchema.optional(),
  amount: paiseSchema,
  billing: billingSchema,
  nextDueDate: isoDateSchema,
  accountId: idSchema.optional(),
  variable: z.boolean(),
  active: z.boolean(),
  history: z.array(recurringHistoryEntrySchema),
})
