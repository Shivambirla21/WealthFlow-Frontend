import { z } from 'zod'
import { idSchema } from './primitives.js'

export const notificationStateSchema = z.object({
  id: idSchema,
  read: z.boolean(),
  dismissed: z.boolean(),
})

export const insightStateSchema = z.object({
  id: idSchema,
  dismissed: z.boolean(),
})
