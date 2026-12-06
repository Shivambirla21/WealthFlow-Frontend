import { liabilities } from '../../api/liabilities.js'
import { queryKeys } from './queryKeys.js'
import {
  useCreateMutation,
  useItemQuery,
  useListQuery,
  useRemoveMutation,
  useUpdateMutation,
} from './useResource.js'

const DEPENDENTS = [queryKeys.snapshots()]

export function useLiabilities(options) {
  return useListQuery(liabilities, queryKeys.liabilities(), options)
}

export function useLiability(id, options) {
  return useItemQuery(liabilities, id, queryKeys.liability, options)
}

export function useCreateLiability() {
  return useCreateMutation(liabilities, {
    listKey: queryKeys.liabilities(),
    invalidate: DEPENDENTS,
  })
}

export function useUpdateLiability() {
  return useUpdateMutation(liabilities, {
    listKey: queryKeys.liabilities(),
    invalidate: DEPENDENTS,
  })
}

export function useRemoveLiability() {
  return useRemoveMutation(liabilities, {
    listKey: queryKeys.liabilities(),
    invalidate: DEPENDENTS,
  })
}
