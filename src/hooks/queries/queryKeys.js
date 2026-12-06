/*
 * queryKeys.js — central TanStack Query key factory (D5). Item keys are
 * children of their list keys, so invalidating a list prefix also
 * invalidates every item query under it.
 */
export const queryKeys = {
  root: ['wf'],

  accounts: () => ['wf', 'accounts'],
  account: (id) => ['wf', 'accounts', id],

  categories: () => ['wf', 'categories'],
  category: (id) => ['wf', 'categories', id],

  transactions: (filter) => ['wf', 'transactions', filter ?? 'all'],
  transaction: (id) => ['wf', 'transactions', 'detail', id],

  budgets: (month) => ['wf', 'budgets', month ?? 'all'],
  budget: (id) => ['wf', 'budgets', 'detail', id],

  goals: () => ['wf', 'goals'],
  goal: (id) => ['wf', 'goals', id],

  contributions: (goalId) => ['wf', 'contributions', goalId ?? 'all'],
  contribution: (id) => ['wf', 'contributions', 'detail', id],

  assets: () => ['wf', 'assets'],
  asset: (id) => ['wf', 'assets', id],

  liabilities: () => ['wf', 'liabilities'],
  liability: (id) => ['wf', 'liabilities', id],

  holdings: () => ['wf', 'holdings'],
  holding: (id) => ['wf', 'holdings', id],

  recurring: () => ['wf', 'recurring'],
  recurringItem: (id) => ['wf', 'recurring', 'detail', id],

  snapshots: () => ['wf', 'snapshots'],

  notifications: () => ['wf', 'notifications'],
  notification: (id) => ['wf', 'notifications', id],

  insights: () => ['wf', 'insights'],
  insight: (id) => ['wf', 'insights', id],

  settings: () => ['wf', 'settings'],
}
