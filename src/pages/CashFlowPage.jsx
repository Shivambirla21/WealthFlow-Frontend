import { useMemo, useState } from 'react'
import PageContainer from '../components/layout/PageContainer.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import MoneyText from '../components/ui/MoneyText.jsx'
import { useTransactions } from '../hooks/queries/useTransactions.js'
import { useCategories } from '../hooks/queries/useCategories.js'
import {
  cashFlowSummary,
  cashFlowByCategory,
  monthlySeries,
  savingsRate,
} from '../domain/cashFlow.js'
import { usePeriod } from '../hooks/usePeriod.js'
import { today } from '../utils/clock.js'
import { formatDate } from '../utils/date.js'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'

const GRANULARITIES = [
  { id: 'monthly', label: 'Monthly' },
  { id: 'quarterly', label: 'Quarterly' },
  { id: 'yearly', label: 'Yearly' },
]

function bucketSeries(series, granularity) {
  if (granularity === 'monthly') return series
  const groups = new Map()
  for (const m of series) {
    const [y, mo] = m.month.split('-').map(Number)
    let key
    let label
    if (granularity === 'quarterly') {
      key = `${y}-Q${Math.ceil(mo / 3)}`
      label = `Q${Math.ceil(mo / 3)} ${y}`
    } else {
      key = String(y)
      label = String(y)
    }
    if (!groups.has(key)) groups.set(key, { key, label, income: 0, expense: 0, net: 0 })
    const g = groups.get(key)
    g.income += m.income
    g.expense += m.expense
    g.net += m.net
  }
  return [...groups.values()]
}

export default function CashFlowPage() {
  useDocumentTitle('Cash Flow')
  const { data: transactions = [], isLoading, isError, refetch } = useTransactions()
  const { data: categories = [] } = useCategories()
  const { period, setPeriod } = usePeriod(today())
  const [granularity, setGranularity] = useState('monthly')

  const range = useMemo(
    () => ({ startDate: period.startDate, endDate: period.endDate }),
    [period.startDate, period.endDate],
  )
  const summary = useMemo(() => cashFlowSummary(transactions, range), [transactions, range])

  const series = useMemo(() => {
    const months = granularity === 'yearly' ? 24 : 12
    return monthlySeries(transactions, { months, endDate: today() })
  }, [transactions, granularity])
  const buckets = useMemo(() => bucketSeries(series, granularity), [series, granularity])

  const byCategory = useMemo(
    () => cashFlowByCategory(transactions, categories, range).slice(0, 8),
    [transactions, categories, range],
  )

  const monthComparison = useMemo(() => {
    const thisMonth = cashFlowSummary(transactions, {
      startDate: today().slice(0, 8) + '01',
      endDate: today(),
    })
    const prevMonthDate = new Date()
    prevMonthDate.setMonth(prevMonthDate.getMonth() - 1)
    const prevKey = `${prevMonthDate.getFullYear()}-${String(prevMonthDate.getMonth() + 1).padStart(2, '0')}`
    const prevStart = `${prevKey}-01`
    const prevEnd = `${prevKey}-${String(new Date(prevMonthDate.getFullYear(), prevMonthDate.getMonth() + 1, 0).getDate()).padStart(2, '0')}`
    const lastMonth = cashFlowSummary(transactions, { startDate: prevStart, endDate: prevEnd })
    return { thisMonth, lastMonth, prevKey }
  }, [transactions])

  const maxFlow = Math.max(1, ...buckets.map((b) => Math.max(b.income, b.expense)))
  const maxCat = Math.max(1, ...byCategory.map((c) => Math.max(c.income, c.expense)))

  return (
    <PageContainer>
      <PageHeader
        title="Cash Flow"
        subtitle="Money in, money out, and what's left"
        showSearch={false}
        showAddButton={false}
      />

      <div className="cf-periods">
        {['today', 'week', 'month', 'last-month', 'quarter', 'year'].map((key) => (
          <button
            key={key}
            type="button"
            className={`cf-chip${period.key === key ? ' active' : ''}`}
            onClick={() => setPeriod(key)}
          >
            {key === 'last-month' ? 'Last month' : key[0].toUpperCase() + key.slice(1)}
          </button>
        ))}
      </div>

      {isLoading && <p className="settings-hint">Loading transactions…</p>}
      {isError && (
        <div className="cf-error">
          <p>Couldn't load transactions.</p>
          <button type="button" className="settings-btn" onClick={() => refetch()}>
            Retry
          </button>
        </div>
      )}

      <div className="cf-stats">
        <div className="cf-stat">
          <span>Income</span>
          <MoneyText value={summary.income} className="cf-stat-value income" />
        </div>
        <div className="cf-stat">
          <span>Expense</span>
          <MoneyText value={summary.expense} className="cf-stat-value expense" />
        </div>
        <div className="cf-stat">
          <span>Net</span>
          <MoneyText value={summary.net} className="cf-stat-value" signed />
        </div>
        <div className="cf-stat">
          <span>Savings rate</span>
          <span className="cf-stat-value">
            {savingsRate(summary.income, summary.expense) != null
              ? `${Math.round(savingsRate(summary.income, summary.expense) * 100)}%`
              : '—'}
          </span>
        </div>
      </div>

      <section className="cf-section">
        <div className="cf-section-head">
          <h2>Income vs expenses</h2>
          <div className="cf-granularity">
            {GRANULARITIES.map((g) => (
              <button
                key={g.id}
                type="button"
                className={`cf-chip${granularity === g.id ? ' active' : ''}`}
                onClick={() => setGranularity(g.id)}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>
        {buckets.length === 0 ? (
          <p className="settings-hint">No transactions in this range.</p>
        ) : (
          <div className="cf-chart" role="img" aria-label="Income versus expenses over time">
            {buckets.map((b) => (
              <div key={b.key} className="cf-col">
                <div className="cf-bars">
                  <div
                    className="cf-bar income"
                    style={{ height: `${(b.income / maxFlow) * 100}%` }}
                    title={`Income ${b.income}`}
                  />
                  <div
                    className="cf-bar expense"
                    style={{ height: `${(b.expense / maxFlow) * 100}%` }}
                    title={`Expense ${b.expense}`}
                  />
                </div>
                <span className="cf-col-label">{b.label ?? b.month.slice(5)}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="cf-grid">
        <section className="cf-section">
          <h2>By category</h2>
          {byCategory.length === 0 && <p className="settings-hint">No data.</p>}
          <ul className="cf-cat-list">
            {byCategory.map((c) => (
              <li key={c.categoryId ?? 'none'}>
                <span className="cf-cat-name">
                  {c.name}
                  <em>{c.kind ?? ''}</em>
                </span>
                <span className="cf-cat-bars">
                  <span
                    className="cf-cat-bar income"
                    style={{ width: `${(c.income / maxCat) * 100}%` }}
                  />
                  <span
                    className="cf-cat-bar expense"
                    style={{ width: `${(c.expense / maxCat) * 100}%` }}
                  />
                </span>
                <MoneyText value={c.net} signed className="cf-cat-net" />
              </li>
            ))}
          </ul>
        </section>

        <section className="cf-section">
          <h2>Month comparison</h2>
          <table className="cf-compare">
            <thead>
              <tr>
                <th />
                <th>This month</th>
                <th>{monthComparison.prevKey}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Income</td>
                <td>
                  <MoneyText value={monthComparison.thisMonth.income} />
                </td>
                <td>
                  <MoneyText value={monthComparison.lastMonth.income} />
                </td>
              </tr>
              <tr>
                <td>Expense</td>
                <td>
                  <MoneyText value={monthComparison.thisMonth.expense} />
                </td>
                <td>
                  <MoneyText value={monthComparison.lastMonth.expense} />
                </td>
              </tr>
              <tr>
                <td>Net</td>
                <td>
                  <MoneyText value={monthComparison.thisMonth.net} signed />
                </td>
                <td>
                  <MoneyText value={monthComparison.lastMonth.net} signed />
                </td>
              </tr>
            </tbody>
          </table>
          <p className="settings-hint">As of {formatDate(today())}</p>
        </section>
      </div>

      <style>{`
        .cf-periods { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 18px; }
        .cf-chip { padding: 6px 14px; border: 1px solid var(--color-border); background: var(--color-surface); color: var(--color-text-muted); border-radius: 999px; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
        .cf-chip.active { background: var(--color-primary); border-color: var(--color-primary); color: #fff; }
        .cf-stats { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 20px; }
        .cf-stat { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; padding: 10px 16px; display: flex; flex-direction: column; gap: 2px; min-width: 130px; }
        .cf-stat span:first-child { font-size: 12px; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.04em; }
        .cf-stat-value { font-size: 18px; font-weight: 700; }
        .cf-stat-value.income { color: var(--color-success); }
        .cf-stat-value.expense { color: var(--color-danger); }
        .cf-section { margin-top: 20px; }
        .cf-section-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
        .cf-section h2 { font-size: 15px; margin: 0 0 12px; }
        .cf-section-head h2 { margin: 0; }
        .cf-granularity { display: flex; gap: 6px; }
        .cf-chart { display: flex; gap: 6px; align-items: flex-end; height: 160px; padding: 12px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; overflow-x: auto; }
        .cf-col { flex: 1; min-width: 40px; display: flex; flex-direction: column; align-items: center; gap: 6px; height: 100%; }
        .cf-bars { display: flex; gap: 3px; align-items: flex-end; height: 120px; width: 100%; justify-content: center; }
        .cf-bar { width: 12px; border-radius: 4px 4px 0 0; min-height: 2px; }
        .cf-bar.income { background: var(--color-success); }
        .cf-bar.expense { background: var(--color-danger); }
        .cf-col-label { font-size: 11px; color: var(--color-text-muted); }
        .cf-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 20px; }
        .cf-cat-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
        .cf-cat-list li { display: grid; grid-template-columns: 110px 1fr auto; align-items: center; gap: 10px; font-size: 13px; }
        .cf-cat-name { font-weight: 600; display: flex; flex-direction: column; }
        .cf-cat-name em { font-style: normal; font-size: 11px; color: var(--color-text-muted); text-transform: capitalize; }
        .cf-cat-bars { display: flex; flex-direction: column; gap: 3px; }
        .cf-cat-bar { height: 6px; border-radius: 999px; }
        .cf-cat-bar.income { background: var(--color-success); }
        .cf-cat-bar.expense { background: var(--color-danger); }
        .cf-cat-net { font-weight: 700; }
        .cf-compare { width: 100%; border-collapse: collapse; font-size: 13px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; overflow: hidden; }
        .cf-compare th, .cf-compare td { padding: 10px 12px; text-align: left; border-bottom: 1px solid var(--color-border); }
        .cf-compare th { color: var(--color-text-muted); font-size: 12px; text-transform: uppercase; }
        .cf-error { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; padding: 20px 0; }
        @media (max-width: 900px) { .cf-grid { grid-template-columns: 1fr; } }
      `}</style>
    </PageContainer>
  )
}
