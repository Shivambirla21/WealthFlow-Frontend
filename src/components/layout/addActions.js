/*
 * addActions — the global "+ Add" destinations (plan 5.3/5.4).
 * Each entry navigates to the page that owns the entity until Step 6
 * wires dedicated creation modals into the shell.
 */
export const addActions = [
  { id: 'expense', label: 'Expense', to: '/transactions' },
  { id: 'income', label: 'Income', to: '/transactions' },
  { id: 'transfer', label: 'Transfer', to: '/transactions' },
  { id: 'goal-contribution', label: 'Goal contribution', to: '/goals' },
  { id: 'asset', label: 'Asset', to: '/net-worth' },
  { id: 'liability', label: 'Liability', to: '/liabilities' },
  { id: 'investment', label: 'Investment', to: '/investments' },
]
