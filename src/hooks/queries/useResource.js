import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

/*
 * useResource.js — shared query/mutation helpers for the data layer (D5).
 * Each resource hook file composes these with its client and keys.
 * Mutations update the list cache optimistically and invalidate on
 * settle; dependent resources are invalidated via `invalidate`.
 */

export function useListQuery(client, queryKey, options) {
  return useQuery({ queryKey, queryFn: () => client.list(), ...options })
}

export function useItemQuery(client, id, makeKey, options) {
  return useQuery({
    queryKey: makeKey(id),
    queryFn: () => client.get(id),
    enabled: Boolean(id),
    ...options,
  })
}

const invalidateKeys = (qc, keys) => {
  keys.forEach((key) => qc.invalidateQueries({ queryKey: key }))
}

export function useCreateMutation(client, { listKey, invalidate = [] }) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input) => client.create(input),
    onMutate: async (input) => {
      await qc.cancelQueries({ queryKey: listKey })
      const previous = qc.getQueryData(listKey)
      const optimistic = client.prepare ? client.prepare(input) : { ...input }
      qc.setQueryData(listKey, (old = []) => [...old, optimistic])
      return { previous }
    },
    onError: (_error, _input, context) => {
      if (context?.previous !== undefined) qc.setQueryData(listKey, context.previous)
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: listKey })
      invalidateKeys(qc, invalidate)
    },
  })
}

export function useUpdateMutation(client, { listKey, invalidate = [] }) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }) => client.update(id, patch),
    onMutate: async ({ id, patch }) => {
      await qc.cancelQueries({ queryKey: listKey })
      const previous = qc.getQueryData(listKey)
      qc.setQueryData(listKey, (old = []) =>
        (old ?? []).map((item) => (item.id === id ? { ...item, ...patch } : item)),
      )
      return { previous }
    },
    onError: (_error, _vars, context) => {
      if (context?.previous !== undefined) qc.setQueryData(listKey, context.previous)
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: listKey })
      invalidateKeys(qc, invalidate)
    },
  })
}

export function useRemoveMutation(client, { listKey, invalidate = [] }) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => client.remove(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: listKey })
      const previous = qc.getQueryData(listKey)
      qc.setQueryData(listKey, (old = []) => (old ?? []).filter((item) => item.id !== id))
      return { previous }
    },
    onError: (_error, _id, context) => {
      if (context?.previous !== undefined) qc.setQueryData(listKey, context.previous)
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: listKey })
      invalidateKeys(qc, invalidate)
    },
  })
}
