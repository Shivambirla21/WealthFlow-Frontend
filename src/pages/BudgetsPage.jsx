import { useMemo, useState } from 'react'
import PageContainer from '../components/layout/PageContainer.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import BudgetModal from '../components/budgets/BudgetModal.jsx'
import { currentMonthKey, shiftMonthKey } from '../components/budgets/monthKeys.js'
import MoneyText from '../components/ui/MoneyText.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import {
  useBudgets,
  useCreateBudget,
  useUpdateBudget,
  useRemoveBudget,
} from '../hooks/queries/useBudgets.js'
import { useTransactions } from '../hooks/queries/useTransactions.js'
import { useCategories } from '../hooks/queries/useCategories.js'
import { budgetSummary } from '../domain/budgets.js'
import { formatDate } from '../utils/date.js'
import { today } from '../utils/clock.js'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'
import { useToast } from '../hooks/useToast.js'

const monthLabel = (key) => {
  const [y, m] = key.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  })
}

export default function BudgetsPage() {
  useDocumentTitle('Budgets')
  const [month, setMonth] = useState(currentMonthKey())
  const { data: budgets = [], isLoading, isError, refetch } = useBudgets(month)
  const { data: allBudgets = [] } = useBudgets()
  const { data: transactions = [] } = useTransactions()
  const { data: categories = [] } = useCategories()
  const createBudget = useCreateBudget()
  const updateBudget = useUpdateBudget()
  const removeBudget = useRemoveBudget()
  const toast = useToast()

  const [modal, setModal] = useState(null) // null | 'new' | budget
  const [deleting, setDeleting] = useState(null)

  const monthTxns = useMemo(
    () => transactions.filter((t) => t.date.startsWith(month)),
    [transactions, month],
  )
  const evaluations = useMemo(
    () => budgetSummary(budgets, monthTxns, { month }),
    [budgets, monthTxns, month],
  )
  const totals = evaluations.totals ?? { totalLimit: 0, totalSpent: 0, percent: 0, status: 'ok' }

  // Trend: last 6 months total spent vs total limit.
  const trend = useMemo(() => {
    const keys = Array.from({ length: 6 }, (_, i) => shiftMonthKey(month, i - 5))
    return keys.map((key) => {
      const ms = allBudgets.filter((b) => b.month === key)
      const mtxns = transactions.filter((t) => t.date.startsWith(key))
      const sum = budgetSummary(ms, mtxns, { month: key }).totals
      return { month: key, spent: sum.totalSpent, limit: sum.totalLimit }
    })
  }, [allBudgets, transactions, month])

  const copyLastMonth = () => {
    const prevKey = shiftMonthKey(month, -1)
    const prev = allBudgets.filter((b) => b.month === prevKey)
    const existing = new Set(budgets.map((b) => b.categoryId))
    const toCopy = prev.filter((b) => !existing.has(b.categoryId))
    if (toCopy.length === 0) {
      toast({ message: 'No budgets from last month to copy', type: 'info' })
      return
    }
    toCopy.forEach((b) => createBudget.mutate({ month, categoryId: b.categoryId, limit: b.limit }))
    toast({
      message: `Copied ${toCopy.length} budget${toCopy.length > 1 ? 's' : ''}`,
      type: 'success',
    })
  }

  const save = ({ categoryId, limit }) => {
    if (modal && modal !== 'new') {
      updateBudget.mutate(
        { id: modal.id, patch: { categoryId, limit } },
        { onSuccess: () => setModal(null) },
      )
    } else {
      createBudget.mutate({ month, categoryId, limit }, { onSuccess: () => setModal(null) })
    }
  }

  const maxTrend = Math.max(1, ...trend.map((t) => Math.max(t.spent, t.limit)))

  return (
    <PageContainer>
      <PageHeader
        title="Budgets"
        subtitle="Plan your spending and stay on track"
        showSearch={false}
        showAddButton
        addButtonText="New budget"
        onAddClick={() => setModal('new')}
      />

      <div className="bud-toolbar">
        <div className="bud-month-nav">
          <button
            type="button"
            className="settings-btn"
            aria-label="Previous month"
            onClick={() => setMonth(shiftMonthKey(month, -1))}
          >
            ←
          </button>
          <strong>{monthLabel(month)}</strong>
          <button
            type="button"
            className="settings-btn"
            aria-label="Next month"
            onClick={() => setMonth(shiftMonthKey(month, 1))}
          >
            →
          </button>
        </div>
        <button type="button" className="settings-btn" onClick={copyLastMonth}>
          Copy last month
        </button>
      </div>

      {isLoading && <p className="settings-hint">Loading budgets…</p>}
      {isError && (
        <div className="bud-error">
          <p>Couldn't load budgets.</p>
          <button type="button" className="settings-btn" onClick={() => refetch()}>
            Retry
          </button>
        </div>
      )}

      <div className="bud-summary">
        <div className="bud-stat">
          <span>Total limit</span>
          <MoneyText value={totals.totalLimit} className="bud-stat-value" />
        </div>
        <div className="bud-stat">
          <span>Spent</span>
          <MoneyText value={totals.totalSpent} className="bud-stat-value" />
        </div>
        <div className="bud-stat">
          <span>Remaining</span>
          <MoneyText value={totals.totalRemaining} className="bud-stat-value" />
        </div>
        <div className="bud-stat">
          <span>Status</span>
          <span className={`bud-status status-${totals.status}`}>
            {totals.status === 'over'
              ? 'Over budget ▲'
              : totals.status === 'near'
                ? 'Near limit'
                : 'On track'}
          </span>
        </div>
      </div>

      {!isLoading && budgets.length === 0 && (
        <div className="bud-empty">
          <p>No budgets for {monthLabel(month)}.</p>
          <div className="bud-empty-actions">
            <button type="button" className="settings-btn primary" onClick={() => setModal('new')}>
              Create budget
            </button>
            <button type="button" className="settings-btn" onClick={copyLastMonth}>
              Copy last month
            </button>
          </div>
        </div>
      )}

      {evaluations.budgets?.length > 0 && (
        <section className="bud-section">
          <h2>Budgets vs actual</h2>
          <ul className="bud-list">
            {evaluations.budgets.map((ev) => {
              const cat = categories.find((c) => c.id === ev.budget.categoryId)
              const pct = ev.percent ?? 0
              const over = ev.status === 'over'
              return (
                <li key={ev.budget.id} className={over ? 'over' : ''}>
                  <div className="bud-row">
                    <span className="bud-name">{cat?.name ?? 'Category'}</span>
                    <span className="bud-nums">
                      <MoneyText value={ev.spent} /> / <MoneyText value={ev.budget.limit} />
                      <em className={`bud-pct status-${ev.status}`}>
                        {Math.round(pct * 100)}%{over && ' ▲'}
                      </em>
                    </span>
                    <span className="bud-row-actions">
                      <button
                        type="button"
                        className="settings-btn"
                        onClick={() => setModal(ev.budget)}
                        aria-label={`Edit ${cat?.name ?? 'budget'}`}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="settings-btn danger"
                        onClick={() => setDeleting(ev.budget)}
                        aria-label={`Delete ${cat?.name ?? 'budget'}`}
                      >
                        Delete
                      </button>
                    </span>
                  </div>
                  <div className="bud-bar" role="img" aria-label={`${Math.round(pct * 100)}% used`}>
                    <div
                      className={`bud-bar-fill status-${ev.status}`}
                      style={{ width: `${Math.min(100, pct * 100)}%` }}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <section className="bud-section">
        <h2>6-month trend</h2>
        <div
          className="bud-trend"
          role="img"
          aria-label="Spent versus limit over the last six months"
        >
          {trend.map((t) => (
            <div key={t.month} className="bud-trend-col">
              <div className="bud-trend-bars">
                <div
                  className="bud-trend-bar limit"
                  style={{ height: `${(t.limit / maxTrend) * 100}%` }}
                  title={`Limit ${t.limit}`}
                />
                <div
                  className="bud-trend-bar spent"
                  style={{ height: `${(t.spent / maxTrend) * 100}%` }}
                  title={`Spent ${t.spent}`}
                />
              </div>
              <span className="bud-trend-label">{t.month.slice(5)}</span>
            </div>
          ))}
        </div>
        <p className="settings-hint">Last updated {formatDate(today())} · limits vs actual spend</p>
      </section>

      <BudgetModal
        isOpen={modal !== null}
        onClose={() => setModal(null)}
        onSave={save}
        categories={categories.filter((c) => c.kind === 'expense' && !c.archived)}
        month={month}
        initial={modal && modal !== 'new' ? modal : null}
        busy={createBudget.isPending || updateBudget.isPending}
      />

      <ConfirmDialog
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          removeBudget.mutate(deleting.id, {
            onSuccess: () => toast({ message: 'Budget deleted', type: 'success' }),
          })
          setDeleting(null)
        }}
        title="Delete budget?"
        message="This removes the budget for this category and month."
        confirmLabel="Delete"
        danger
      />

      <style>{`
        .bud-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; flex-wrap: wrap; }
        .bud-month-nav { display: flex; align-items: center; gap: 10px; }
        .bud-summary { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 20px; }
        .bud-stat { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; padding: 10px 16px; display: flex; flex-direction: column; gap: 2px; min-width: 130px; }
        .bud-stat span:first-child { font-size: 12px; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.04em; }
        .bud-stat-value { font-size: 18px; font-weight: 700; }
        .bud-status { font-size: 13px; font-weight: 700; }
        .bud-status.status-over { color: var(--color-danger); }
        .bud-status.status-near { color: var(--color-warning); }
        .bud-status.status-ok { color: var(--color-success); }
        .bud-section { margin-top: 20px; }
        .bud-section h2 { font-size: 15px; margin: 0 0 10px; }
        .bud-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 12px; }
        .bud-list li { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; padding: 12px 14px; }
        .bud-list li.over { border-left: 3px solid var(--color-danger); }
        .bud-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
        .bud-name { font-weight: 600; flex: 1; min-width: 120px; }
        .bud-nums { display: flex; align-items: baseline; gap: 6px; font-size: 13px; color: var(--color-text-muted); }
        .bud-pct { font-style: normal; font-weight: 700; margin-left: 6px; }
        .bud-pct.status-over { color: var(--color-danger); }
        .bud-pct.status-near { color: var(--color-warning); }
        .bud-pct.status-ok { color: var(--color-success); }
        .bud-row-actions { display: flex; gap: 6px; }
        .bud-bar { height: 8px; background: var(--color-surface-hover); border-radius: 999px; margin-top: 10px; overflow: hidden; }
        .bud-bar-fill { height: 100%; border-radius: 999px; }
        .bud-bar-fill.status-ok { background: var(--color-success); }
        .bud-bar-fill.status-near { background: var(--color-warning); }
        .bud-bar-fill.status-over { background: var(--color-danger); }
        .bud-trend { display: flex; gap: 10px; align-items: flex-end; height: 140px; padding: 12px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; }
        .bud-trend-col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; height: 100%; justify-content: flex-end; }
        .bud-trend-bars { display: flex; gap: 3px; align-items: flex-end; height: 100px; width: 100%; justify-content: center; }
        .bud-trend-bar { width: 14px; border-radius: 4px 4px 0 0; min-height: 2px; }
        .bud-trend-bar.limit { background: var(--color-border); }
        .bud-trend-bar.spent { background: var(--color-primary); }
        .bud-trend-label { font-size: 11px; color: var(--color-text-muted); }
        .bud-empty { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; padding: 24px 0; }
        .bud-empty p { margin: 0; color: var(--color-text-muted); }
        .bud-empty-actions { display: flex; gap: 8px; }
        .bud-error { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; padding: 20px 0; }
      `}</style>
    </PageContainer>
  )
}
