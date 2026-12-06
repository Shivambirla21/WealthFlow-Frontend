import { localClient } from './client.js'
import { recurringSchema } from '../domain/schemas/recurring.js'

export const recurring = localClient('recurring', recurringSchema, {
  defaults: { variable: false, active: true, history: [] },
})
