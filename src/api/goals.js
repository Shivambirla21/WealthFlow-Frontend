import { localClient } from './client.js'
import { contributionSchema, goalSchema } from '../domain/schemas/goal.js'

export const goals = localClient('goals', goalSchema)
export const contributions = localClient('contributions', contributionSchema)
