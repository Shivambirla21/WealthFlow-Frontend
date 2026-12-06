import { recurring } from '../../api/recurring.js'
import { queryKeys } from './queryKeys.js'
import {
  useCreateMutation,
  useItemQuery,
  useListQuery,
  useRemoveMutation,
  useUpdateMutation,
} from './useResource.js'

// Recurring items generate transactions, so transaction queries refetch.
const DEPENDENTS = [queryKeys.transactions()]

export function useRecurringItems(options) {
  return useListQuery(recurring, queryKeys.recurring(), options)
}

export function useRecurringItem(id, options) {
  return useItemQuery(recurring, id, queryKeys.recurringItem, options)
}

export function useCreateRecurringItem() {
  return useCreateMutation(recurring, {
    listKey: queryKeys.recurring(),
    invalidate: DEPENDENTS,
  })
}

export function useUpdateRecurringItem() {
  return useUpdateMutation(recurring, {
    listKey: queryKeys.recurring(),
    invalidate: DEPENDENTS,
  })
}

export function useRemoveRecurringItem() {
  return useRemoveMutation(recurring, {
    listKey: queryKeys.recurring(),
    invalidate: DEPENDENTS,
  })
}
