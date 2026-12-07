import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { insights, notifications } from '../../api/notifications.js'
import { queryKeys } from './queryKeys.js'

export function useNotifications(options) {
  return useQuery({
    queryKey: queryKeys.notifications(),
    queryFn: () => notifications.list(),
    ...options,
  })
}

export function useMarkNotification() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, patch }) => {
      // State records are created lazily — update() returns null for an
      // id that has no record yet, so fall back to create.
      const updated = await notifications.update(id, patch)
      if (updated) return updated
      return notifications.create({ id, read: false, dismissed: false, ...patch })
    },
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.notifications() }),
  })
}

export function useInsights(options) {
  return useQuery({ queryKey: queryKeys.insights(), queryFn: () => insights.list(), ...options })
}

export function useDismissInsight() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, patch }) => {
      const updated = await insights.update(id, patch)
      if (updated) return updated
      return insights.create({ id, dismissed: false, ...patch })
    },
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.insights() }),
  })
}
