import { z } from 'zod'
import { idSchema, isoDateSchema, nonNegativePaiseSchema, paiseSchema } from './primitives.js'

export const liabilityKindSchema = z.enum(['credit-card', 'personal', 'home', 'vehicle', 'other'])

export const liabilitySchema = z.object({
  id: idSchema,
  name: z.string().min(1),
  kind: liabilityKindSchema,
  originalAmount: nonNegativePaiseSchema,
  balance: paiseSchema,
  interestRate: z.number().min(0),
  minPayment: nonNegativePaiseSchema,
  dueDay: z.number().int().min(1).max(31),
  creditLimit: nonNegativePaiseSchema.optional(),
  startDate: isoDateSchema,
})
