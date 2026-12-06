import { NavigationIcons } from '../iconSets.js'

// Grouped primary navigation (plan 5.2); shared by sidebar + mobile drawer.
export const navGroups = [
  {
    label: 'Overview',
    items: [
      { to: '/speedometer', label: 'Speedometer', icon: NavigationIcons.Speedometer },
      { to: '/wealth-chart', label: 'Wealth Chart', icon: NavigationIcons.WealthChart },
      { to: '/dashboard', label: 'Overview', icon: NavigationIcons.Overview },
    ],
  },
  {
    label: 'Money',
    items: [
      { to: '/transactions', label: 'Transactions', icon: NavigationIcons.Transactions },
      { to: '/budgets', label: 'Budgets', icon: NavigationIcons.Budgets },
      { to: '/cash-flow', label: 'Cash Flow', icon: NavigationIcons.CashFlow },
      { to: '/recurring', label: 'Recurring', icon: NavigationIcons.Recurring },
      { to: '/accounts', label: 'Accounts', icon: NavigationIcons.Accounts },
    ],
  },
  {
    label: 'Wealth',
    items: [
      { to: '/net-worth', label: 'Net Worth', icon: NavigationIcons.NetWorth },
      { to: '/assets', label: 'Assets', icon: NavigationIcons.Assets },
      { to: '/liabilities', label: 'Liabilities', icon: NavigationIcons.Liabilities },
      { to: '/investments', label: 'Investments', icon: NavigationIcons.Investments },
      { to: '/goals', label: 'Goals', icon: NavigationIcons.Goals },
    ],
  },
  {
    label: 'Insights',
    items: [
      { to: '/insights', label: 'Insights', icon: NavigationIcons.Insights },
      { to: '/reports', label: 'Reports', icon: NavigationIcons.Reports },
    ],
  },
]
