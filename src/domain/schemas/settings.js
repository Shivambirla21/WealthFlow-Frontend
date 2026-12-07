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
  // Free-form per-section preferences (plan 6.1); every key optional.
  preferences: z
    .object({
      accentColor: z.string().optional(),
      budgetMonthStart: z.number().int().min(1).max(28).optional(),
      budgetAlertThreshold: z.number().int().min(50).max(100).optional(),
      budgetRollover: z.boolean().optional(),
      budgetAutoFillRecurring: z.boolean().optional(),
      monthlyIncome: nonNegativePaiseSchema.optional(),
      dashboardWidgets: z.array(z.string()).optional(),
      dashboardHidden: z.array(z.string()).optional(),
      notifications: z
        .object({
          quietHours: z.boolean().optional(),
          email: z.boolean().optional(),
          push: z.boolean().optional(),
          inApp: z.boolean().optional(),
          budgetWarnings: z.boolean().optional(),
          paymentsDue: z.boolean().optional(),
          largeTransactions: z.boolean().optional(),
          weeklySummary: z.boolean().optional(),
        })
        .partial()
        .optional(),
    })
    .partial()
    .optional(),
})
