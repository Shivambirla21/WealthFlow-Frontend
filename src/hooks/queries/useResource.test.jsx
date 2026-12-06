import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useAccounts, useCreateAccount, useUpdateAccount } from './useAccounts.js'
import { useTransactions, useCreateTransaction } from './useTransactions.js'

const makeWrapper = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>
}

beforeEach(() => {
  localStorage.clear()
})

describe('query hooks', () => {
  it('useAccounts lists and creates with optimistic update', async () => {
    const wrapper = makeWrapper()
    const { result } = renderHook(() => ({ list: useAccounts(), create: useCreateAccount() }), {
      wrapper,
    })

    await waitFor(() => expect(result.current.list.isSuccess).toBe(true))
    expect(result.current.list.data).toEqual([])

    result.current.create.mutate({ name: 'HDFC', type: 'bank' })

    // Optimistic: item appears before the mutation settles.
    await waitFor(() => expect(result.current.list.data).toHaveLength(1))
    expect(result.current.list.data[0].name).toBe('HDFC')
    expect(result.current.list.data[0].id).toBeTruthy()

    await waitFor(() => expect(result.current.create.isSuccess).toBe(true))
    expect(result.current.list.data[0].currency).toBe('INR')
  })

  it('useUpdateAccount patches the cached list', async () => {
    const wrapper = makeWrapper()
    const { result } = renderHook(
      () => ({ list: useAccounts(), create: useCreateAccount(), update: useUpdateAccount() }),
      { wrapper },
    )
    await waitFor(() => expect(result.current.list.isSuccess).toBe(true))
    result.current.create.mutate({ name: 'Old', type: 'bank' })
    await waitFor(() => expect(result.current.list.data).toHaveLength(1))
    const id = result.current.list.data[0].id

    result.current.update.mutate({ id, patch: { name: 'New' } })
    await waitFor(() => expect(result.current.list.data[0].name).toBe('New'))
    await waitFor(() => expect(result.current.update.isSuccess).toBe(true))
  })

  it('transaction mutations invalidate account queries', async () => {
    const wrapper = makeWrapper()
    const { result } = renderHook(
      () => ({ txns: useTransactions(), createTxn: useCreateTransaction() }),
      { wrapper },
    )
    await waitFor(() => expect(result.current.txns.isSuccess).toBe(true))
    result.current.createTxn.mutate({
      type: 'expense',
      amount: 5000,
      date: '2026-12-01',
      accountId: 'acc-1',
    })
    await waitFor(() => expect(result.current.createTxn.isSuccess).toBe(true))
    await waitFor(() => expect(result.current.txns.data).toHaveLength(1))
    expect(result.current.txns.data[0].amount).toBe(5000)
  })
})
