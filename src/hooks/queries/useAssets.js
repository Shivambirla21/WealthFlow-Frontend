import { assets } from '../../api/assets.js'
import { queryKeys } from './queryKeys.js'
import {
  useCreateMutation,
  useItemQuery,
  useListQuery,
  useRemoveMutation,
  useUpdateMutation,
} from './useResource.js'

const DEPENDENTS = [queryKeys.snapshots()]

export function useAssets(options) {
  return useListQuery(assets, queryKeys.assets(), options)
}

export function useAsset(id, options) {
  return useItemQuery(assets, id, queryKeys.asset, options)
}

export function useCreateAsset() {
  return useCreateMutation(assets, { listKey: queryKeys.assets(), invalidate: DEPENDENTS })
}

export function useUpdateAsset() {
  return useUpdateMutation(assets, { listKey: queryKeys.assets(), invalidate: DEPENDENTS })
}

export function useRemoveAsset() {
  return useRemoveMutation(assets, { listKey: queryKeys.assets(), invalidate: DEPENDENTS })
}
