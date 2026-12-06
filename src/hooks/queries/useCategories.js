import { categories } from '../../api/categories.js'
import { queryKeys } from './queryKeys.js'
import {
  useCreateMutation,
  useItemQuery,
  useListQuery,
  useRemoveMutation,
  useUpdateMutation,
} from './useResource.js'

export function useCategories(options) {
  return useListQuery(categories, queryKeys.categories(), options)
}

export function useCategory(id, options) {
  return useItemQuery(categories, id, queryKeys.category, options)
}

export function useCreateCategory() {
  return useCreateMutation(categories, { listKey: queryKeys.categories() })
}

export function useUpdateCategory() {
  return useUpdateMutation(categories, { listKey: queryKeys.categories() })
}

export function useRemoveCategory() {
  return useRemoveMutation(categories, { listKey: queryKeys.categories() })
}
