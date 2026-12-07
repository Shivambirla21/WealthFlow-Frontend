import { useMemo, useState } from 'react'
import PageContainer from '../components/layout/PageContainer.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import MoneyText from '../components/ui/MoneyText.jsx'
import { useTransactions } from '../hooks/queries/useTransactions.js'
import { useCategories } from '../hooks/queries/useCategories.js'
import { useAccounts } from '../hooks/queries/useAccounts.js'
import { useBudgets } from '../hooks/queries/useBudgets.js'
import { usePeriod } from '../hooks/usePeriod.js'
import { cashFlowSummary, cashFlowByCategory } from '../domain/cashFlow.js'
import { budgetSummary } from '../domain/budgets.js'
import { today } from '../utils/clock.js'
import { formatDate } from '../utils/date.js'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'

const REPORTS = [
  { id: 'summary', title: 'Monthly summary', csv: false },
  { id: 'income', title: 'Income', csv: true },
  { id: 'expenses', title: 'Expenses', csv: true },
  { id: 'cash-flow', title: 'Cash flow', csv: true },
  { id: 'transactions', title: 'Transactions', csv: true },
]

function csvEscape(v) {
  const s = String(v ?? '')
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function downloadCsv(filename, headers, rows) {
  const csv = [headers, ...rows].map((r) => r.map(csvEscape).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function ReportsPage() {
  useDocumentTitle('Reports')
  const { data: transactions = [] } = useTransactions()
  const { data: categories = [] } = useCategories()
  const { data: accounts = [] } = useAccounts()
  const { data: budgets = [] } = useBudgets()
  const { period } = usePeriod(today())
  const [report, setReport] = useState('summary')

  const range = useMemo(
    () => ({ startDate: period.startDate, endDate: period.endDate }),
    [period.startDate, period.endDate],
  )
  const inRange = useMemo(
    () => transactions.filter((t) => t.date >= range.startDate && t.date <= range.endDate),
    [transactions, range],
  )
  const summary = useMemo(() => cashFlowSummary(inRange), [inRange])
  const byCat = useMemo(() => cashFlowByCategory(inRange, categories), [inRange, categories])
  const budget = useMemo(
    () => budgetSummary(budgets, inRange, { month: range.startDate.slice(0, 7) }),
    [budgets, inRange, range],
  )
  const accountName = (id) => accounts.find((a) => a.id === id)?.name ?? id
  const catName = (id) => categories.find((c) => c.id === id)?.name ?? 'Uncategorized'

  const paiseToRupees = (p) => (p / 100).toFixed(2)

  const exportCsv = () => {
    const stamp = today()
    if (report === 'transactions') {
      downloadCsv(
        `transactions-${stamp}.csv`,
        ['Date', 'Type', 'Amount', 'Category', 'Account', 'To account', 'Merchant', 'Notes'],
        inRange.map((t) => [
          t.date,
          t.type,
          paiseToRupees(t.amount),
          catName(t.categoryId),
          accountName(t.accountId),
          t.toAccountId ? accountName(t.toAccountId) : '',
          t.merchant ?? '',
          t.notes ?? '',
        ]),
      )
    } else if (report === 'income' || report === 'expenses') {
      const kind = report === 'income' ? 'income' : 'expense'
      downloadCsv(
        `${report}-${stamp}.csv`,
        ['Date', 'Amount', 'Category', 'Account', 'Merchant', 'Notes'],
        inRange
          .filter((t) => t.type === kind)
          .map((t) => [
            t.date,
            paiseToRupees(t.amount),
            catName(t.categoryId),
            accountName(t.accountId),
            t.merchant ?? '',
            t.notes ?? '',
          ]),
      )
    } else if (report === 'cash-flow') {
      downloadCsv(
        `cash-flow-${stamp}.csv`,
        ['Category', 'Income', 'Expense', 'Net'],
        byCat.map((c) => [
          c.name,
          paiseToRupees(c.income),
          paiseToRupees(c.expense),
          paiseToRupees(c.net),
        ]),
      )
    }
  }

  const canCsv = REPORTS.find((r) => r.id === report)?.csv

  return (
    <PageContainer>
      <PageHeader
        title="Reports"
        subtitle="Generate, preview and export your data"
        showSearch={false}
        showAddButton={false}
      />

      <div className="rep-picker">
        {REPORTS.map((r) => (
          <button
            key={r.id}
            type="button"
            className={`cf-chip${report === r.id ? ' active' : ''}`}
            onClick={() => setReport(r.id)}
          >
            {r.title}
          </button>
        ))}
      </div>
      <p className="settings-hint">
        Period: {formatDate(range.startDate)} → {formatDate(range.endDate)} (change via the period
        selector in the header)
      </p>

      <div className="rep-actions">
        <button type="button" className="settings-btn" onClick={() => window.print()}>
          PDF via browser print
        </button>
        {canCsv && (
          <button type="button" className="settings-btn primary" onClick={exportCsv}>
            Export CSV
          </button>
        )}
      </div>

      <article className="rep-preview" aria-label="Report preview">
        <header className="rep-preview-head">
          <h1>{REPORTS.find((r) => r.id === report)?.title} report</h1>
          <p>
            {formatDate(range.startDate)} — {formatDate(range.endDate)} · Generated{' '}
            {formatDate(today())}
          </p>
        </header>

        {report === 'summary' && (
          <>
            <section>
              <h2>Overview</h2>
              <table className="rep-table">
                <tbody>
                  <tr>
                    <td>Income</td>
                    <td>
                      <MoneyText value={summary.income} />
                    </td>
                  </tr>
                  <tr>
                    <td>Expenses</td>
                    <td>
                      <MoneyText value={summary.expense} />
                    </td>
                  </tr>
                  <tr>
                    <td>Net cash flow</td>
                    <td>
                      <MoneyText value={summary.net} signed />
                    </td>
                  </tr>
                  <tr>
                    <td>Transactions</td>
                    <td>{inRange.length}</td>
                  </tr>
                </tbody>
              </table>
            </section>
            <section>
              <h2>Budget vs actual</h2>
              {budget.budgets.length === 0 ? (
                <p>No budgets this month.</p>
              ) : (
                <table className="rep-table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Limit</th>
                      <th>Spent</th>
                      <th>Remaining</th>
                    </tr>
                  </thead>
                  <tbody>
                    {budget.budgets.map((b) => (
                      <tr key={b.budget.id}>
                        <td>{catName(b.budget.categoryId)}</td>
                        <td>
                          <MoneyText value={b.budget.limit} />
                        </td>
                        <td>
                          <MoneyText value={b.spent} />
                        </td>
                        <td>
                          <MoneyText value={b.remaining} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          </>
        )}

        {(report === 'income' || report === 'expenses') && (
          <table className="rep-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Merchant</th>
                <th>Category</th>
                <th>Account</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {inRange
                .filter((t) => t.type === (report === 'income' ? 'income' : 'expense'))
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((t) => (
                  <tr key={t.id}>
                    <td>{formatDate(t.date)}</td>
                    <td>{t.merchant || '—'}</td>
                    <td>{catName(t.categoryId)}</td>
                    <td>{accountName(t.accountId)}</td>
                    <td>
                      <MoneyText value={t.amount} />
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}

        {report === 'cash-flow' && (
          <table className="rep-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Income</th>
                <th>Expense</th>
                <th>Net</th>
              </tr>
            </thead>
            <tbody>
              {byCat.map((c) => (
                <tr key={c.categoryId ?? 'none'}>
                  <td>{c.name}</td>
                  <td>
                    <MoneyText value={c.income} />
                  </td>
                  <td>
                    <MoneyText value={c.expense} />
                  </td>
                  <td>
                    <MoneyText value={c.net} signed />
                  </td>
                </tr>
              ))}
              <tr className="rep-total">
                <td>Total</td>
                <td>
                  <MoneyText value={summary.income} />
                </td>
                <td>
                  <MoneyText value={summary.expense} />
                </td>
                <td>
                  <MoneyText value={summary.net} signed />
                </td>
              </tr>
            </tbody>
          </table>
        )}

        {report === 'transactions' && (
          <table className="rep-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Description</th>
                <th>Category</th>
                <th>Account</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {inRange
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((t) => (
                  <tr key={t.id}>
                    <td>{formatDate(t.date)}</td>
                    <td>{t.type}</td>
                    <td>{t.merchant || t.notes || '—'}</td>
                    <td>{t.type === 'transfer' ? '—' : catName(t.categoryId)}</td>
                    <td>
                      {t.type === 'transfer'
                        ? `${accountName(t.accountId)} → ${accountName(t.toAccountId)}`
                        : accountName(t.accountId)}
                    </td>
                    <td>
                      <MoneyText value={t.amount} />
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </article>

      <style>{`
        .rep-picker { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
        .cf-chip { padding: 6px 14px; border: 1px solid var(--color-border); background: var(--color-surface); color: var(--color-text-muted); border-radius: 999px; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
        .cf-chip.active { background: var(--color-primary); border-color: var(--color-primary); color: #fff; }
        .rep-actions { display: flex; gap: 10px; margin: 14px 0 20px; }
        .rep-preview { background: #fff; color: #111; border-radius: 12px; padding: 32px; max-width: 800px; }
        .rep-preview-head { border-bottom: 2px solid #ddd; padding-bottom: 12px; margin-bottom: 20px; }
        .rep-preview-head h1 { margin: 0 0 6px; font-size: 24px; }
        .rep-preview-head p { margin: 0; color: #666; font-size: 13px; }
        .rep-preview section { margin-bottom: 24px; }
        .rep-preview h2 { font-size: 16px; margin: 0 0 10px; }
        .rep-preview p { font-size: 13px; color: #444; }
        .rep-table { width: 100%; border-collapse: collapse; font-size: 13px; }
        .rep-table th, .rep-table td { padding: 8px 10px; text-align: left; border-bottom: 1px solid #eee; }
        .rep-table th { color: #666; font-size: 11px; text-transform: uppercase; }
        .rep-total td { font-weight: 700; border-top: 2px solid #ddd; }
        @media print {
          body * { visibility: hidden; }
          .rep-preview, .rep-preview * { visibility: visible; }
          .rep-preview { position: absolute; inset: 0; max-width: none; border-radius: 0; }
          .rep-actions, .rep-picker, .settings-hint { display: none !important; }
        }
      `}</style>
    </PageContainer>
  )
}
