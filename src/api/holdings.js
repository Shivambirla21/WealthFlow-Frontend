import { localClient } from './client.js'
import { holdingSchema } from '../domain/schemas/holding.js'

export const holdings = localClient('holdings', holdingSchema)
