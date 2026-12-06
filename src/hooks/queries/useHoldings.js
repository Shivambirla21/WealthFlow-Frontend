import { holdings } from '../../api/holdings.js'
import { queryKeys } from './queryKeys.js'
import {
  useCreateMutation,
  useItemQuery,
  useListQuery,
  useRemoveMutation,
  useUpdateMutation,
} from './useResource.js'

const DEPENDENTS = [queryKeys.snapshots()]

export function useHoldings(options) {
  return useListQuery(holdings, queryKeys.holdings(), options)
}

export function useHolding(id, options) {
  return useItemQuery(holdings, id, queryKeys.holding, options)
}

export function useCreateHolding() {
  return useCreateMutation(holdings, { listKey: queryKeys.holdings(), invalidate: DEPENDENTS })
}

export function useUpdateHolding() {
  return useUpdateMutation(holdings, { listKey: queryKeys.holdings(), invalidate: DEPENDENTS })
}

export function useRemoveHolding() {
  return useRemoveMutation(holdings, { listKey: queryKeys.holdings(), invalidate: DEPENDENTS })
}
