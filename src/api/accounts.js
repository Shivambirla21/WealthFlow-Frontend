import { localClient } from './client.js'
import { accountSchema } from '../domain/schemas/account.js'

export const accounts = localClient('accounts', accountSchema, {
  defaults: { institution: '', type: 'bank', openingBalance: 0, currency: 'INR', archived: false },
})
