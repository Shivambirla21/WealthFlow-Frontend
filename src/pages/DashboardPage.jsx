import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/layout/PageHeader.jsx'
import Drawer from '../components/ui/Drawer.jsx'
import MoneyText from '../components/ui/MoneyText.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useSettings } from '../hooks/useSettings.js'
import { useTransactions } from '../hooks/queries/useTransactions.js'
import { useAccounts, useAccountBalances } from '../hooks/queries/useAccounts.js'
import { useAssets } from '../hooks/queries/useAssets.js'
import { useLiabilities } from '../hooks/queries/useLiabilities.js'
import { useHoldings } from '../hooks/queries/useHoldings.js'
import { useBudgets } from '../hooks/queries/useBudgets.js'
import { useRecurringItems } from '../hooks/queries/useRecurring.js'
import { useGoals, useContributions } from '../hooks/queries/useGoals.js'
import { useCategories } from '../hooks/queries/useCategories.js'
import { useSnapshots } from '../hooks/queries/useSnapshots.js'
import { computeNetWorth, snapshotHistory } from '../domain/netWorth.js'
import { cashFlowSummary, monthlySeries, cashFlowByCategory } from '../domain/cashFlow.js'
import { budgetSummary } from '../domain/budgets.js'
import { dueWithin } from '../domain/recurring.js'
import { evaluateGoals } from '../domain/goals.js'
import { deriveInsights } from '../domain/insights.js'
import { getGreeting } from '../utils/greeting.js'
import { now, today } from '../utils/clock.js'
import { formatDate } from '../utils/date.js'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'

const WIDGETS = [
  { id: 'stats', label: 'Stat cards' },
  { id: 'networth', label: 'Net worth' },
  { id: 'cashflow', label: 'Cash flow' },
  { id: 'spending', label: 'Spending' },
  { id: 'budget', label: 'Budget health' },
  { id: 'recent', label: 'Recent transactions' },
  { id: 'upcoming', label: 'Upcoming payments' },
  { id: 'insights', label: 'Insights' },
  { id: 'goals', label: 'Goals' },
]

function Card({ title, children, to }) {
  return (
    <section className="db-card">
      <div className="db-card-head">
        <h2>{title}</h2>
        {to && (
          <Link to={to} className="db-link">
            View all
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}

export default function DashboardPage() {
  useDocumentTitle('Dashboard')
  const { userName } = useAuth()
  const { settings, updateSettings } = useSettings()
  const [customizing, setCustomizing] = useState(false)

  const { data: transactions = [] } = useTransactions()
  const { data: accounts = [] } = useAccounts()
  const { balances } = useAccountBalances()
  const { data: assets = [] } = useAssets()
  const { data: liabilities = [] } = useLiabilities()
  const { data: holdings = [] } = useHoldings()
  const { data: budgets = [] } = useBudgets()
  const { data: recurring = [] } = useRecurringItems()
  const { data: goals = [] } = useGoals()
  const { data: contributions = [] } = useContributions()
  const { data: categories = [] } = useCategories()
  const { data: snapshots = [] } = useSnapshots()

  const asOf = today()
  const monthRange = useMemo(() => {
    const start = `${asOf.slice(0, 8)}01`
    const end = asOf
    return { startDate: start, endDate: end }
  }, [asOf])

  const netWorth = useMemo(
    () => computeNetWorth({ accounts, transactions, assets, liabilities, holdings }),
    [accounts, transactions, assets, liabilities, holdings],
  )
  const monthFlow = useMemo(
    () => cashFlowSummary(transactions, monthRange),
    [transactions, monthRange],
  )
  const savings = monthFlow.income > 0 ? monthFlow.net / monthFlow.income : null
  const accountsTotal = useMemo(() => [...balances.values()].reduce((s, v) => s + v, 0), [balances])
  const history = useMemo(() => snapshotHistory(snapshots), [snapshots])
  const cashSeries = useMemo(
    () => monthlySeries(transactions, { months: 6, endDate: asOf }),
    [transactions, asOf],
  )
  const spendByCat = useMemo(
    () => cashFlowByCategory(transactions, categories, monthRange).slice(0, 5),
    [transactions, categories, monthRange],
  )
  const budgetEval = useMemo(
    () => budgetSummary(budgets, transactions, { month: asOf.slice(0, 7) }),
    [budgets, transactions, asOf],
  )
  const upcoming = useMemo(
    () => dueWithin(recurring, { asOf, days: 30 }).slice(0, 6),
    [recurring, asOf],
  )
  const insights = useMemo(
    () =>
      deriveInsights({
        transactions,
        categories,
        budgets,
        recurring,
        goals,
        contributions,
        accounts,
        holdings,
        asOf,
      }).slice(0, 4),
    [transactions, categories, budgets, recurring, goals, contributions, accounts, holdings, asOf],
  )
  const goalEvals = useMemo(
    () => evaluateGoals(goals, contributions, { asOf }),
    [goals, contributions, asOf],
  )
  const recentTxns = useMemo(
    () => [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6),
    [transactions],
  )

  const hasData = transactions.length > 0 || accounts.length > 0 || goals.length > 0

  // Widget visibility/order from settings.preferences.dashboardWidgets
  const widgetOrder = useMemo(() => {
    const saved = settings?.preferences?.dashboardWidgets
    if (Array.isArray(saved) && saved.length > 0) {
      const known = saved.filter((id) => WIDGETS.some((w) => w.id === id))
      const missing = WIDGETS.filter((w) => !known.includes(w.id)).map((w) => w.id)
      return [...known, ...missing]
    }
    return WIDGETS.map((w) => w.id)
  }, [settings])

  const savedHidden = settings?.preferences?.dashboardHidden
  const [draftOrder, setDraftOrder] = useState(null)
  const [draftHidden, setDraftHidden] = useState(null)
  const editingOrder = draftOrder ?? widgetOrder
  const hidden = draftHidden ?? (Array.isArray(savedHidden) ? savedHidden : [])

  const saveWidgets = () => {
    updateSettings({
      preferences: {
        ...(settings?.preferences ?? {}),
        dashboardWidgets: editingOrder,
        dashboardHidden: hidden,
      },
    })
    setDraftOrder(null)
    setDraftHidden(null)
    setCustomizing(false)
  }

  const move = (id, dir) =>
    setDraftOrder((order) => {
      const list = [...(order ?? editingOrder)]
      const i = list.indexOf(id)
      const j = i + dir
      if (i < 0 || j < 0 || j >= list.length) return list
      ;[list[i], list[j]] = [list[j], list[i]]
      return list
    })

  const toggleWidget = (id) =>
    setDraftHidden((h) => {
      const list = h ?? [...hidden]
      return list.includes(id) ? list.filter((w) => w !== id) : [...list, id]
    })

  const widgets = {
    stats: (
      <div className="db-stats">
        {[
          { label: 'Net worth', value: netWorth.netWorth, to: '/net-worth' },
          { label: 'This month income', value: monthFlow.income, to: '/cash-flow' },
          { label: 'This month spent', value: monthFlow.expense, to: '/cash-flow' },
          {
            label: 'Savings rate',
            value: null,
            text: savings != null ? `${Math.round(savings * 100)}%` : '—',
            to: '/cash-flow',
          },
          { label: 'Accounts', value: accountsTotal, to: '/accounts' },
        ].map((s) => (
          <Link key={s.label} to={s.to} className="db-stat">
            <span>{s.label}</span>
            {s.text ? (
              <strong>{s.text}</strong>
            ) : (
              <MoneyText value={s.value} className="db-stat-value" />
            )}
          </Link>
        ))}
      </div>
    ),
    networth: (
      <Card title="Net worth" to="/net-worth">
        <MoneyText value={netWorth.netWorth} className="db-big" />
        {history.length > 1 && <Sparkline data={history.map((s) => s.netWorth)} />}
      </Card>
    ),
    cashflow: (
      <Card title="Cash flow — 6 months" to="/cash-flow">
        <div className="db-bars">
          {cashSeries.map((m) => (
            <div
              key={m.month}
              className="db-bar-col"
              title={`${m.month}: in ${m.income} / out ${m.expense}`}
            >
              <div
                className="db-bar income"
                style={{
                  height: `${Math.max(2, (m.income / Math.max(1, ...cashSeries.map((x) => x.income))) * 60)}px`,
                }}
              />
              <div
                className="db-bar expense"
                style={{
                  height: `${Math.max(2, (m.expense / Math.max(1, ...cashSeries.map((x) => x.expense))) * 60)}px`,
                }}
              />
              <span>{m.month.slice(5)}</span>
            </div>
          ))}
        </div>
      </Card>
    ),
    spending: (
      <Card title="Top spending" to="/cash-flow">
        <ul className="db-list">
          {spendByCat
            .filter((c) => c.expense > 0)
            .map((c) => (
              <li key={c.categoryId ?? 'x'}>
                <span>{c.name}</span>
                <MoneyText value={c.expense} />
              </li>
            ))}
          {spendByCat.every((c) => c.expense === 0) && (
            <li className="db-empty">No spending this month.</li>
          )}
        </ul>
      </Card>
    ),
    budget: (
      <Card title="Budget health" to="/budgets">
        {budgetEval.budgets.length === 0 ? (
          <p className="db-empty">No budgets for this month.</p>
        ) : (
          <>
            <div className="db-budget-bar">
              <div
                className={`db-budget-fill status-${budgetEval.status}`}
                style={{ width: `${Math.min(100, (budgetEval.percent ?? 0) * 100)}%` }}
              />
            </div>
            <p className="db-muted">
              <MoneyText value={budgetEval.totalSpent} /> of{' '}
              <MoneyText value={budgetEval.totalLimit} /> used
            </p>
          </>
        )}
      </Card>
    ),
    recent: (
      <Card title="Recent transactions" to="/transactions">
        <ul className="db-list">
          {recentTxns.map((t) => (
            <li key={t.id}>
              <span>
                {t.merchant || t.notes || t.type}
                <em>{formatDate(t.date)}</em>
              </span>
              <MoneyText value={t.amount} signed={t.type === 'income'} />
            </li>
          ))}
          {recentTxns.length === 0 && <li className="db-empty">No transactions yet.</li>}
        </ul>
      </Card>
    ),
    upcoming: (
      <Card title="Upcoming payments" to="/recurring">
        <ul className="db-list">
          {upcoming.map(({ recurring: r, nextDue, status }) => (
            <li key={r.id}>
              <span>
                {r.name}
                <em>{formatDate(nextDue)}</em>
              </span>
              <span className={`db-chip status-${status}`}>{status}</span>
            </li>
          ))}
          {upcoming.length === 0 && <li className="db-empty">Nothing due in the next 30 days.</li>}
        </ul>
      </Card>
    ),
    insights: (
      <Card title="Insights" to="/insights">
        <ul className="db-list">
          {insights.map((i) => (
            <li key={i.id}>
              <span>
                {i.title}
                <em>{i.severity}</em>
              </span>
            </li>
          ))}
          {insights.length === 0 && (
            <li className="db-empty">All clear — no insights right now.</li>
          )}
        </ul>
      </Card>
    ),
    goals: (
      <Card title="Goals" to="/goals">
        <ul className="db-list">
          {goalEvals.slice(0, 4).map((ev) => (
            <li key={ev.goal.id}>
              <span>
                {ev.goal.name}
                <span className="db-goal-bar">
                  <span style={{ width: `${Math.min(100, (ev.percent ?? 0) * 100)}%` }} />
                </span>
              </span>
              <MoneyText value={ev.saved} />
            </li>
          ))}
          {goalEvals.length === 0 && <li className="db-empty">No goals yet.</li>}
        </ul>
      </Card>
    ),
  }

  const visibleWidgets = editingOrder.filter((id) => widgets[id] && !hidden.includes(id))

  return (
    <div className="dashboard-main">
      <PageHeader
        title={`Good ${getGreeting(now().getHours())}, ${userName.split(' ')[0]}`}
        subtitle="Here's your financial overview for today"
        showSearch={false}
        showAddButton={false}
        additionalActions={
          <button type="button" className="settings-btn" onClick={() => setCustomizing(true)}>
            Customize dashboard
          </button>
        }
      />

      {!hasData && (
        <div className="db-empty-state">
          <h2>Welcome to WealthFlow</h2>
          <p>Add your first account or transaction to see your dashboard come alive.</p>
          <div className="db-empty-actions">
            <Link to="/accounts" className="settings-btn primary">
              Add an account
            </Link>
            <Link to="/transactions" className="settings-btn">
              Add a transaction
            </Link>
          </div>
        </div>
      )}

      <div className="db-grid">
        {visibleWidgets.map((id) => (
          <div key={id} className={id === 'stats' ? 'db-span-full' : ''}>
            {widgets[id]}
          </div>
        ))}
      </div>

      <Drawer
        isOpen={customizing}
        onClose={() => {
          setCustomizing(false)
          setDraftOrder(null)
          setDraftHidden(null)
        }}
        title="Customize dashboard"
      >
        <p className="settings-hint">Show, hide and reorder widgets. Saved automatically.</p>
        <ul className="db-customize">
          {editingOrder.map((id) => {
            const w = WIDGETS.find((x) => x.id === id)
            const index = editingOrder.indexOf(id)
            return (
              <li key={id}>
                <label className="db-customize-check">
                  <input
                    type="checkbox"
                    checked={!hidden.includes(id)}
                    onChange={() => toggleWidget(id)}
                  />
                  {w.label}
                </label>
                <span className="db-customize-move">
                  <button
                    type="button"
                    className="settings-btn"
                    onClick={() => move(id, -1)}
                    disabled={index === 0}
                    aria-label={`Move ${w.label} up`}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="settings-btn"
                    onClick={() => move(id, 1)}
                    disabled={index === editingOrder.length - 1}
                    aria-label={`Move ${w.label} down`}
                  >
                    ↓
                  </button>
                </span>
              </li>
            )
          })}
        </ul>
        <div className="db-customize-actions">
          <button
            type="button"
            className="settings-btn"
            onClick={() => {
              setDraftOrder(null)
              setDraftHidden(null)
              setCustomizing(false)
            }}
          >
            Cancel
          </button>
          <button type="button" className="settings-btn primary" onClick={saveWidgets}>
            Save
          </button>
        </div>
      </Drawer>

      <style>{`
        .dashboard-main { flex: 1; min-width: 0; padding: 28px 40px 48px; display: flex; flex-direction: column; gap: 20px; }
        .db-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; }
        .db-stat { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; padding: 14px 16px; display: flex; flex-direction: column; gap: 4px; text-decoration: none; color: inherit; }
        .db-stat span { font-size: 12px; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.04em; }
        .db-stat-value { font-size: 20px; font-weight: 700; }
        .db-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
        .db-span-full { grid-column: 1 / -1; }
        .db-card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 16px; padding: 18px; }
        .db-card-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
        .db-card-head h2 { font-size: 15px; margin: 0; }
        .db-link { font-size: 12px; color: var(--color-primary); text-decoration: none; font-weight: 600; }
        .db-big { font-size: 28px; font-weight: 800; display: block; margin-bottom: 8px; }
        .db-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
        .db-list li { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 8px 0; border-top: 1px solid var(--color-border); font-size: 13px; }
        .db-list li:first-child { border-top: none; }
        .db-list li span:first-child { display: flex; flex-direction: column; min-width: 0; }
        .db-list li em { font-style: normal; font-size: 11px; color: var(--color-text-muted); }
        .db-empty { color: var(--color-text-muted); font-size: 13px; }
        .db-bars { display: flex; gap: 10px; align-items: flex-end; height: 110px; }
        .db-bar-col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; height: 100%; justify-content: flex-end; }
        .db-bar-col > div { display: flex; flex-direction: column; align-items: center; }
        .db-bar { width: 14px; border-radius: 4px 4px 0 0; }
        .db-bar.income { background: var(--color-success); }
        .db-bar.expense { background: var(--color-danger); }
        .db-bar-col span { font-size: 10px; color: var(--color-text-muted); }
        .db-budget-bar { height: 10px; background: var(--color-surface-hover); border-radius: 999px; overflow: hidden; margin-bottom: 8px; }
        .db-budget-fill { height: 100%; background: var(--color-success); }
        .db-budget-fill.status-near { background: var(--color-warning); }
        .db-budget-fill.status-over { background: var(--color-danger); }
        .db-muted { margin: 0; font-size: 13px; color: var(--color-text-muted); }
        .db-chip { font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 2px 8px; border-radius: 999px; background: var(--color-surface-hover); color: var(--color-text-muted); }
        .db-chip.status-overdue { background: #FDECEC; color: var(--color-danger); }
        .db-chip.status-upcoming { background: #FFF4E0; color: var(--color-warning); }
        .db-goal-bar { display: block; height: 5px; background: var(--color-surface-hover); border-radius: 999px; margin-top: 4px; overflow: hidden; }
        .db-goal-bar span { display: block; height: 100%; background: var(--color-primary); }
        .db-empty-state { background: var(--color-surface); border: 1px dashed var(--color-border); border-radius: 16px; padding: 40px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 10px; }
        .db-empty-state h2 { margin: 0; font-size: 20px; }
        .db-empty-state p { margin: 0; color: var(--color-text-muted); }
        .db-empty-actions { display: flex; gap: 10px; margin-top: 8px; }
        .db-customize { list-style: none; margin: 0 0 16px; padding: 0; display: flex; flex-direction: column; gap: 6px; }
        .db-customize li { display: flex; align-items: center; justify-content: space-between; padding: 8px 10px; border: 1px solid var(--color-border); border-radius: 10px; }
        .db-customize-check { display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 600; cursor: pointer; }
        .db-customize-move { display: flex; gap: 4px; }
        .db-customize-actions { display: flex; justify-content: flex-end; gap: 10px; }
        .db-spark { display: block; }
        @media (max-width: 1100px) { .db-grid { grid-template-columns: 1fr; } }
        @media (max-width: 768px) { .dashboard-main { padding: 16px; } }
        @media (min-width: 1400px) { .dashboard-main { padding: 28px 40px; } }
      `}</style>
    </div>
  )
}

function Sparkline({ data }) {
  const W = 200
  const H = 48
  const min = Math.min(...data)
  const max = Math.max(...data)
  const span = max - min || 1
  const step = data.length > 1 ? W / (data.length - 1) : 0
  const points = data.map((v, i) => `${i * step},${H - ((v - min) / span) * H}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="db-spark" aria-hidden="true">
      <polyline points={points} fill="none" stroke="var(--color-primary)" strokeWidth="2" />
    </svg>
  )
}
