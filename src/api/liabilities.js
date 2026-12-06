import { localClient } from './client.js'
import { liabilitySchema } from '../domain/schemas/liability.js'

export const liabilities = localClient('liabilities', liabilitySchema, {
  defaults: { interestRate: 0, minPayment: 0, dueDay: 1 },
})
