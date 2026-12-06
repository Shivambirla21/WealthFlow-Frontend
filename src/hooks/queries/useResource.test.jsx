import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  useAccountBalances,
  useAccounts,
  useCreateAccount,
  useDeleteAccount,
  useUpdateAccount,
} from './useAccounts.js'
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

  it('useAccountBalances derives opening + transactions', async () => {
    const wrapper = makeWrapper()
    const { result } = renderHook(
      () => ({
        balances: useAccountBalances(),
        create: useCreateAccount(),
        createTxn: useCreateTransaction(),
      }),
      { wrapper },
    )
    result.current.create.mutate({ name: 'A', type: 'bank', openingBalance: 10000 })
    await waitFor(() => expect(result.current.create.isSuccess).toBe(true))
    const accountId = result.current.create.data.id

    await waitFor(() => expect(result.current.balances.isLoading).toBe(false))
    await waitFor(() => expect(result.current.balances.balances.get(accountId)).toBe(10000))

    result.current.createTxn.mutate({
      type: 'expense',
      amount: 2500,
      date: '2026-12-01',
      accountId,
    })
    await waitFor(() => expect(result.current.balances.balances.get(accountId)).toBe(7500))
  })

  it('useDeleteAccount archives when transactions exist, removes otherwise', async () => {
    const wrapper = makeWrapper()
    const { result } = renderHook(
      () => ({
        list: useAccounts(),
        create: useCreateAccount(),
        createTxn: useCreateTransaction(),
        del: useDeleteAccount(),
      }),
      { wrapper },
    )
    await waitFor(() => expect(result.current.list.isSuccess).toBe(true))

    // Account with no transactions → hard delete.
    result.current.create.mutate({ name: 'Empty', type: 'bank' })
    await waitFor(() => expect(result.current.list.data).toHaveLength(1))
    const emptyId = result.current.list.data[0].id
    result.current.del.mutate(emptyId)
    await waitFor(() => expect(result.current.del.isSuccess).toBe(true))
    await waitFor(() => expect(result.current.list.data).toHaveLength(0))

    // Account with a transaction → archived, still in list.
    result.current.create.mutate({ name: 'Used', type: 'bank' })
    await waitFor(() => expect(result.current.list.data).toHaveLength(1))
    const usedId = result.current.list.data[0].id
    result.current.createTxn.mutate({
      type: 'income',
      amount: 100,
      date: '2026-12-01',
      accountId: usedId,
    })
    await waitFor(() => expect(result.current.createTxn.isSuccess).toBe(true))
    result.current.del.mutate(usedId)
    await waitFor(() => expect(result.current.del.isSuccess).toBe(true))
    await waitFor(() =>
      expect(result.current.list.data.find((a) => a.id === usedId)?.archived).toBe(true),
    )
  })
})
