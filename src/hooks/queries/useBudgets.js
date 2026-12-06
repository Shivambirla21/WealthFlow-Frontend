import { budgets } from '../../api/budgets.js'
import { queryKeys } from './queryKeys.js'
import {
  useCreateMutation,
  useItemQuery,
  useListQuery,
  useRemoveMutation,
  useUpdateMutation,
} from './useResource.js'

export function useBudgets(month, options) {
  return useListQuery(budgets, queryKeys.budgets(month), options)
}

export function useBudget(id, options) {
  return useItemQuery(budgets, id, queryKeys.budget, options)
}

export function useCreateBudget() {
  return useCreateMutation(budgets, { listKey: queryKeys.budgets() })
}

export function useUpdateBudget() {
  return useUpdateMutation(budgets, { listKey: queryKeys.budgets() })
}

export function useRemoveBudget() {
  return useRemoveMutation(budgets, { listKey: queryKeys.budgets() })
}
