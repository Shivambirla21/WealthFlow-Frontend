import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { settingsApi } from '../../api/settings.js'
import { queryKeys } from './queryKeys.js'

export function useSettingsQuery(options) {
  return useQuery({ queryKey: queryKeys.settings(), queryFn: () => settingsApi.get(), ...options })
}

export function useUpdateSettings() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (patch) => settingsApi.update(patch),
    onMutate: async (patch) => {
      await qc.cancelQueries({ queryKey: queryKeys.settings() })
      const previous = qc.getQueryData(queryKeys.settings())
      qc.setQueryData(queryKeys.settings(), (old) => ({ ...old, ...patch }))
      return { previous }
    },
    onError: (_error, _patch, context) => {
      if (context?.previous !== undefined) qc.setQueryData(queryKeys.settings(), context.previous)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.settings() }),
  })
}
