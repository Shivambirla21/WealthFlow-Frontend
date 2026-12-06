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
    mutationFn: ({ id, patch }) => notifications.update(id, patch),
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.notifications() }),
  })
}

export function useInsights(options) {
  return useQuery({ queryKey: queryKeys.insights(), queryFn: () => insights.list(), ...options })
}

export function useDismissInsight() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }) => insights.update(id, patch),
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.insights() }),
  })
}
