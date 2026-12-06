import { transactions } from '../../api/transactions.js'
import { queryKeys } from './queryKeys.js'
import {
  useCreateMutation,
  useItemQuery,
  useListQuery,
  useRemoveMutation,
  useUpdateMutation,
} from './useResource.js'

// A transaction changes account balances, budgets and net worth — all
// derived from this collection, so dependent queries are invalidated.
const DEPENDENTS = [queryKeys.accounts(), queryKeys.budgets(), queryKeys.snapshots()]

export function useTransactions(filter, options) {
  return useListQuery(transactions, queryKeys.transactions(filter), options)
}

export function useTransaction(id, options) {
  return useItemQuery(transactions, id, queryKeys.transaction, options)
}

export function useCreateTransaction() {
  return useCreateMutation(transactions, {
    listKey: queryKeys.transactions(),
    invalidate: DEPENDENTS,
  })
}

export function useUpdateTransaction() {
  return useUpdateMutation(transactions, {
    listKey: queryKeys.transactions(),
    invalidate: DEPENDENTS,
  })
}

export function useRemoveTransaction() {
  return useRemoveMutation(transactions, {
    listKey: queryKeys.transactions(),
    invalidate: DEPENDENTS,
  })
}
