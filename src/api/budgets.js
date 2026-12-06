import { localClient } from './client.js'
import { budgetSchema } from '../domain/schemas/budget.js'

export const budgets = localClient('budgets', budgetSchema)
