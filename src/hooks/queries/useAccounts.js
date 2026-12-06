import { useMemo } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { accounts } from '../../api/accounts.js'
import { transactions } from '../../api/transactions.js'
import { accountBalances, shouldArchiveAccount } from '../../domain/balances.js'
import { queryKeys } from './queryKeys.js'
import {
  useCreateMutation,
  useItemQuery,
  useListQuery,
  useRemoveMutation,
  useUpdateMutation,
} from './useResource.js'
import { useTransactions } from './useTransactions.js'

const SNAPSHOT_KEYS = [queryKeys.snapshots()]

export function useAccounts(options) {
  return useListQuery(accounts, queryKeys.accounts(), options)
}

export function useAccount(id, options) {
  return useItemQuery(accounts, id, queryKeys.account, options)
}

// Derived balances: openingBalance + Σ transactions (never stored).
export function useAccountBalances() {
  const accountsQuery = useAccounts()
  const transactionsQuery = useTransactions()
  return useMemo(() => {
    const ready = accountsQuery.data && transactionsQuery.data
    return {
      balances: ready ? accountBalances(accountsQuery.data, transactionsQuery.data) : new Map(),
      isLoading: accountsQuery.isLoading || transactionsQuery.isLoading,
      isError: accountsQuery.isError || transactionsQuery.isError,
    }
  }, [
    accountsQuery.data,
    accountsQuery.isLoading,
    accountsQuery.isError,
    transactionsQuery.data,
    transactionsQuery.isLoading,
    transactionsQuery.isError,
  ])
}

export function useCreateAccount() {
  return useCreateMutation(accounts, {
    listKey: queryKeys.accounts(),
    invalidate: SNAPSHOT_KEYS,
  })
}

export function useUpdateAccount() {
  return useUpdateMutation(accounts, {
    listKey: queryKeys.accounts(),
    invalidate: SNAPSHOT_KEYS,
  })
}

export function useRemoveAccount() {
  return useRemoveMutation(accounts, {
    listKey: queryKeys.accounts(),
    invalidate: SNAPSHOT_KEYS,
  })
}

// Plan 3.6: deleting an account with transaction history archives it
// (archived: true) instead of removing the record.
export function useDeleteAccount() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id) => {
      const all = await transactions.list()
      if (shouldArchiveAccount(id, all)) {
        return accounts.update(id, { archived: true })
      }
      return accounts.remove(id)
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: queryKeys.accounts() })
      SNAPSHOT_KEYS.forEach((key) => qc.invalidateQueries({ queryKey: key }))
    },
  })
}
