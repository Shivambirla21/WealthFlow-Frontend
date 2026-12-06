import { z } from 'zod'
import {
  idSchema,
  isoDateSchema,
  isoDateTimeSchema,
  nonNegativePaiseSchema,
  positivePaiseSchema,
} from './primitives.js'

export const goalSchema = z.object({
  id: idSchema,
  name: z.string().min(1),
  icon: z.string().optional(),
  targetAmount: positivePaiseSchema,
  targetDate: isoDateSchema,
  monthlyContribution: nonNegativePaiseSchema,
  createdAt: isoDateTimeSchema,
})

export const contributionSchema = z.object({
  id: idSchema,
  goalId: idSchema,
  amount: positivePaiseSchema,
  date: isoDateSchema,
  note: z.string().optional(),
})
