import { z } from 'zod'
import {
  currencyCodeSchema,
  idSchema,
  isoDateTimeSchema,
  nonNegativePaiseSchema,
} from './primitives.js'

export const accountTypeSchema = z.enum([
  'bank',
  'cash',
  'credit-card',
  'investment',
  'loan',
  'wallet',
])

export const accountSchema = z.object({
  id: idSchema,
  name: z.string().min(1),
  institution: z.string().optional(),
  type: accountTypeSchema,
  openingBalance: nonNegativePaiseSchema,
  currency: currencyCodeSchema,
  archived: z.boolean(),
  createdAt: isoDateTimeSchema,
})
