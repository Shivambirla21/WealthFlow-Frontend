import { QueryClient } from '@tanstack/react-query'

/*
 * Shared QueryClient for the data layer (D5). Components never touch it
 * directly — they use hooks in src/hooks/queries/, which call src/api/*.
 * When the backend arrives, only the api/* function bodies change.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})
