import { z } from 'zod'

/*
 * Shared schema primitives (D2/D6). Money is integer paise; dates are
 * ISO strings — z.iso.date() enforces YYYY-MM-DD, z.iso.datetime()
 * enforces full ISO timestamps.
 */

export const idSchema = z.string().min(1)

export const paiseSchema = z.number().int()
export const nonNegativePaiseSchema = paiseSchema.nonnegative()
export const positivePaiseSchema = paiseSchema.positive()

export const isoDateSchema = z.iso.date()
export const isoDateTimeSchema = z.iso.datetime()

export const currencyCodeSchema = z.enum(['INR', 'USD', 'EUR', 'GBP'])

// Calendar month key, e.g. '2026-12'.
export const monthKeySchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Expected YYYY-MM')
