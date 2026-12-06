import { useMemo } from 'react'
import { useAccounts } from './queries/useAccounts.js'
import { useBudgets } from './queries/useBudgets.js'
import { useCategories } from './queries/useCategories.js'
import { useGoals, useContributions } from './queries/useGoals.js'
import { useNotifications } from './queries/useNotifications.js'
import { useRecurringItems } from './queries/useRecurring.js'
import { useSettingsQuery } from './queries/useSettingsQuery.js'
import { DEFAULT_SETTINGS } from '../config/settings.js'
import { useTransactions } from './queries/useTransactions.js'
import { deriveNotifications, visibleNotifications } from '../domain/notifications.js'
import { today as todayISO } from '../utils/clock.js'

/*
 * useNotificationFeed — assembles the derived notification feed (plan
 * 4.11 domain + 5.4 bell). Runs the underlying list queries and merges
 * persisted read/dismiss state. `asOf` injectable for tests.
 */
export function useNotificationFeed({ asOf } = {}) {
  const accounts = useAccounts()
  const budgets = useBudgets()
  const categories = useCategories()
  const goals = useGoals()
  const contributions = useContributions()
  const recurring = useRecurringItems()
  const transactions = useTransactions()
  const states = useNotifications()
  const { data: settingsData } = useSettingsQuery()
  const settings = settingsData ?? DEFAULT_SETTINGS

  const feed = useMemo(() => {
    const ctx = {
      accounts: accounts.data,
      budgets: budgets.data,
      categories: categories.data,
      goals: goals.data,
      contributions: contributions.data,
      recurring: recurring.data,
      transactions: transactions.data,
      settings,
      asOf: asOf ?? todayISO(),
    }
    return deriveNotifications(ctx)
  }, [
    accounts.data,
    budgets.data,
    categories.data,
    goals.data,
    contributions.data,
    recurring.data,
    transactions.data,
    settings,
    asOf,
  ])

  const items = useMemo(() => visibleNotifications(feed, states.data), [feed, states.data])

  return {
    items,
    unreadCount: items.filter((n) => !n.read).length,
    isLoading:
      accounts.isLoading ||
      budgets.isLoading ||
      categories.isLoading ||
      goals.isLoading ||
      contributions.isLoading ||
      recurring.isLoading ||
      transactions.isLoading ||
      states.isLoading,
  }
}
