import { z } from 'zod'
import { idSchema, isoDateSchema, isoDateTimeSchema, positivePaiseSchema } from './primitives.js'

export const transactionTypeSchema = z.enum(['income', 'expense', 'transfer'])

export const transactionSchema = z.object({
  id: idSchema,
  type: transactionTypeSchema,
  amount: positivePaiseSchema,
  date: isoDateSchema,
  accountId: idSchema,
  toAccountId: idSchema.optional(),
  categoryId: idSchema.optional(),
  merchant: z.string().optional(),
  notes: z.string().optional(),
  recurringId: idSchema.optional(),
  createdAt: isoDateTimeSchema,
})
