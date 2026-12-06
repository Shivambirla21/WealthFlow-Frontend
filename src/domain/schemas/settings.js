import { z } from 'zod'
import { nonNegativePaiseSchema } from './primitives.js'

export const themeSchema = z.enum(['light', 'dark', 'system'])
export const groupingSchema = z.enum(['indian', 'international'])
export const densitySchema = z.enum(['comfortable', 'compact'])

export const settingsSchema = z.object({
  currency: z.enum(['INR', 'USD', 'EUR', 'GBP']),
  grouping: groupingSchema,
  weekStart: z.number().int().min(0).max(6),
  fyStart: z.number().int().min(1).max(12),
  theme: themeSchema,
  density: densitySchema,
  hideBalances: z.boolean(),
  onboardingDone: z.boolean(),
  sidebarCollapsed: z.boolean().default(false),
  defaultMonthlyBudget: nonNegativePaiseSchema.optional(),
})
