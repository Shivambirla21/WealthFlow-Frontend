import { localClient } from './client.js'
import { transactionSchema } from '../domain/schemas/transaction.js'

export const transactions = localClient('transactions', transactionSchema)
