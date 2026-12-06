import { accounts } from '../../api/accounts.js'
import { queryKeys } from './queryKeys.js'
import {
  useCreateMutation,
  useItemQuery,
  useListQuery,
  useRemoveMutation,
  useUpdateMutation,
} from './useResource.js'

export function useAccounts(options) {
  return useListQuery(accounts, queryKeys.accounts(), options)
}

export function useAccount(id, options) {
  return useItemQuery(accounts, id, queryKeys.account, options)
}

export function useCreateAccount() {
  return useCreateMutation(accounts, {
    listKey: queryKeys.accounts(),
    invalidate: [queryKeys.snapshots()],
  })
}

export function useUpdateAccount() {
  return useUpdateMutation(accounts, {
    listKey: queryKeys.accounts(),
    invalidate: [queryKeys.snapshots()],
  })
}

export function useRemoveAccount() {
  return useRemoveMutation(accounts, {
    listKey: queryKeys.accounts(),
    invalidate: [queryKeys.snapshots()],
  })
}
