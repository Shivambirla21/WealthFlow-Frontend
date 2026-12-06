import { contributions, goals } from '../../api/goals.js'
import { queryKeys } from './queryKeys.js'
import {
  useCreateMutation,
  useItemQuery,
  useListQuery,
  useRemoveMutation,
  useUpdateMutation,
} from './useResource.js'

export function useGoals(options) {
  return useListQuery(goals, queryKeys.goals(), options)
}

export function useGoal(id, options) {
  return useItemQuery(goals, id, queryKeys.goal, options)
}

export function useCreateGoal() {
  return useCreateMutation(goals, {
    listKey: queryKeys.goals(),
    invalidate: [queryKeys.contributions()],
  })
}

export function useUpdateGoal() {
  return useUpdateMutation(goals, {
    listKey: queryKeys.goals(),
    invalidate: [queryKeys.contributions()],
  })
}

export function useRemoveGoal() {
  return useRemoveMutation(goals, {
    listKey: queryKeys.goals(),
    invalidate: [queryKeys.contributions()],
  })
}

export function useContributions(goalId, options) {
  return useListQuery(contributions, queryKeys.contributions(goalId), options)
}

export function useContribution(id, options) {
  return useItemQuery(contributions, id, queryKeys.contribution, options)
}

export function useCreateContribution() {
  return useCreateMutation(contributions, {
    listKey: queryKeys.contributions(),
    invalidate: [queryKeys.goals()],
  })
}

export function useUpdateContribution() {
  return useUpdateMutation(contributions, {
    listKey: queryKeys.contributions(),
    invalidate: [queryKeys.goals()],
  })
}

export function useRemoveContribution() {
  return useRemoveMutation(contributions, {
    listKey: queryKeys.contributions(),
    invalidate: [queryKeys.goals()],
  })
}
