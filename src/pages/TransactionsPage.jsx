import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageContainer from '../components/layout/PageContainer.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import TransactionModal from '../components/transactions/TransactionModal.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import MoneyText from '../components/ui/MoneyText.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import {
  useTransactions,
  useCreateTransaction,
  useUpdateTransaction,
  useRemoveTransaction,
} from '../hooks/queries/useTransactions.js'
import { useAccounts } from '../hooks/queries/useAccounts.js'
import { useCategories } from '../hooks/queries/useCategories.js'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'
import { formatDate } from '../utils/date.js'
import { useToast } from '../hooks/useToast.js'

const PAGE_SIZE = 20

const TYPE_LABEL = { income: 'Income', expense: 'Expense', transfer: 'Transfer' }

export default function TransactionsPage() {
  useDocumentTitle('Transactions')
  const [params, setParams] = useSearchParams()
  const { data: transactions = [], isLoading, isError, refetch } = useTransactions()
  const { data: accounts = [] } = useAccounts()
  const { data: categories = [] } = useCategories()
  const createTxn = useCreateTransaction()
  const updateTxn = useUpdateTransaction()
  const removeTxn = useRemoveTransaction()
  const toast = useToast()

  const [modal, setModal] = useState(null) // null | 'new' | txn
  const [deleting, setDeleting] = useState(null) // txn | {bulk:[ids]}
  const [selected, setSelected] = useState(() => new Set())
  const [page, setPage] = useState(0)

  const filters = useMemo(
    () => ({
      q: params.get('q') ?? '',
      type: params.get('type') ?? 'all',
      account: params.get('account') ?? 'all',
      category: params.get('category') ?? 'all',
      from: params.get('from') ?? '',
      to: params.get('to') ?? '',
    }),
    [params],
  )
  const setFilter = (k, v) => {
    const next = new URLSearchParams(params)
    if (!v || v === 'all') next.delete(k)
    else next.set(k, v)
    setParams(next, { replace: true })
    setPage(0)
  }

  const accountName = (id) => accounts.find((a) => a.id === id)?.name ?? '—'
  const categoryName = (id) => categories.find((c) => c.id === id)?.name ?? 'Uncategorized'

  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase()
    return transactions
      .filter((t) => {
        if (filters.type !== 'all' && t.type !== filters.type) return false
        if (
          filters.account !== 'all' &&
          t.accountId !== filters.account &&
          t.toAccountId !== filters.account
        )
          return false
        if (filters.category !== 'all' && t.categoryId !== filters.category) return false
        if (filters.from && t.date < filters.from) return false
        if (filters.to && t.date > filters.to) return false
        if (q && !`${t.merchant ?? ''} ${t.notes ?? ''}`.toLowerCase().includes(q)) return false
        return true
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
  }, [transactions, filters])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount - 1)
  const pageRows = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE)

  const totals = useMemo(() => {
    let income = 0
    let expense = 0
    for (const t of filtered) {
      if (t.type === 'income') income += t.amount
      else if (t.type === 'expense') expense += t.amount
    }
    return { income, expense }
  }, [filtered])

  const toggleSelect = (id) =>
    setSelected((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const confirmDelete = () => {
    if (!deleting) return
    const ids = deleting.bulk ? deleting.bulk : [deleting.id]
    const removed = transactions.filter((t) => ids.includes(t.id))
    ids.forEach((id) => removeTxn.mutate(id))
    setSelected(new Set())
    setDeleting(null)
    toast({
      message: `${removed.length} transaction${removed.length > 1 ? 's' : ''} deleted`,
      type: 'info',
      duration: 6000,
      action: {
        label: 'Undo',
        onClick: () => {
          removed.forEach((txn) => {
            const { id, createdAt, ...rest } = txn
            void id
            void createdAt
            createTxn.mutate(rest)
          })
        },
      },
    })
  }

  const saveTransaction = (data) => {
    const { parts, ...base } = data
    if (modal && modal !== 'new') {
      updateTxn.mutate({ id: modal.id, patch: base }, { onSuccess: () => setModal(null) })
      return
    }
    if (parts && parts.length > 1) {
      // Split: first part updates/creates the base txn, rest are new txns.
      const [first, ...rest] = parts
      const payload = { ...base, amount: first.amount, categoryId: first.categoryId }
      createTxn.mutate(payload, {
        onSuccess: () => {
          rest.forEach((p) =>
            createTxn.mutate({ ...base, amount: p.amount, categoryId: p.categoryId }),
          )
          setModal(null)
        },
      })
    } else if (parts && parts.length === 1) {
      createTxn.mutate(
        { ...base, amount: parts[0].amount, categoryId: parts[0].categoryId },
        {
          onSuccess: () => setModal(null),
        },
      )
    } else {
      createTxn.mutate(base, { onSuccess: () => setModal(null) })
    }
  }

  const inputCls = 'settings-input'
  const selectCls = 'settings-select'

  return (
    <PageContainer>
      <PageHeader
        title="Transactions"
        subtitle="Every rupee in and out, in one place"
        showSearch={false}
        showAddButton
        addButtonText="Add transaction"
        onAddClick={() => setModal('new')}
      />

      <div className="tx-stats">
        <div className="tx-stat">
          <span>Income</span>
          <MoneyText value={totals.income} className="tx-stat-value income" />
        </div>
        <div className="tx-stat">
          <span>Expense</span>
          <MoneyText value={totals.expense} className="tx-stat-value expense" />
        </div>
        <div className="tx-stat">
          <span>Net</span>
          <MoneyText value={totals.income - totals.expense} className="tx-stat-value" />
        </div>
      </div>

      <div className="tx-filters">
        <input
          className={inputCls}
          placeholder="Search merchant or notes…"
          aria-label="Search transactions"
          value={filters.q}
          onChange={(e) => setFilter('q', e.target.value)}
        />
        <select
          className={selectCls}
          aria-label="Filter by type"
          value={filters.type}
          onChange={(e) => setFilter('type', e.target.value)}
        >
          <option value="all">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
          <option value="transfer">Transfer</option>
        </select>
        <select
          className={selectCls}
          aria-label="Filter by account"
          value={filters.account}
          onChange={(e) => setFilter('account', e.target.value)}
        >
          <option value="all">All accounts</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <select
          className={selectCls}
          aria-label="Filter by category"
          value={filters.category}
          onChange={(e) => setFilter('category', e.target.value)}
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          className={inputCls}
          type="date"
          aria-label="From date"
          value={filters.from}
          onChange={(e) => setFilter('from', e.target.value)}
        />
        <input
          className={inputCls}
          type="date"
          aria-label="To date"
          value={filters.to}
          onChange={(e) => setFilter('to', e.target.value)}
        />
        {(filters.q ||
          filters.type !== 'all' ||
          filters.account !== 'all' ||
          filters.category !== 'all' ||
          filters.from ||
          filters.to) && (
          <button
            type="button"
            className="settings-btn"
            onClick={() => setParams({}, { replace: true })}
          >
            Clear
          </button>
        )}
      </div>

      {selected.size > 0 && (
        <div className="tx-bulkbar" role="toolbar" aria-label="Bulk actions">
          <span>{selected.size} selected</span>
          <button
            type="button"
            className="settings-btn danger"
            onClick={() => setDeleting({ bulk: [...selected] })}
          >
            Delete selected
          </button>
          <button type="button" className="settings-btn" onClick={() => setSelected(new Set())}>
            Clear selection
          </button>
        </div>
      )}

      {isLoading && <p className="settings-hint">Loading transactions…</p>}
      {isError && (
        <div className="tx-error-state">
          <p>Couldn't load transactions.</p>
          <button type="button" className="settings-btn" onClick={() => refetch()}>
            Retry
          </button>
        </div>
      )}
      {!isLoading && !isError && filtered.length === 0 && (
        <EmptyState
          title={transactions.length === 0 ? 'No transactions yet' : 'No matches'}
          description={
            transactions.length === 0
              ? 'Add your first transaction to start tracking.'
              : 'Try adjusting the filters.'
          }
          action={
            transactions.length === 0 ? (
              <button
                type="button"
                className="settings-btn primary"
                onClick={() => setModal('new')}
              >
                Add transaction
              </button>
            ) : undefined
          }
        />
      )}

      {pageRows.length > 0 && (
        <div className="tx-table-wrap">
          <table className="tx-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    aria-label="Select all on page"
                    checked={pageRows.every((t) => selected.has(t.id))}
                    onChange={(e) =>
                      setSelected((s) => {
                        const next = new Set(s)
                        pageRows.forEach((t) =>
                          e.target.checked ? next.add(t.id) : next.delete(t.id),
                        )
                        return next
                      })
                    }
                  />
                </th>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th>Account</th>
                <th className="tx-amount-col">Amount</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {pageRows.map((t) => (
                <tr key={t.id}>
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`Select ${t.merchant || t.type}`}
                      checked={selected.has(t.id)}
                      onChange={() => toggleSelect(t.id)}
                    />
                  </td>
                  <td>{formatDate(t.date)}</td>
                  <td>
                    <span className="tx-desc">
                      {t.merchant || t.notes || TYPE_LABEL[t.type]}
                      {t.notes && t.merchant && <em className="tx-notes">{t.notes}</em>}
                    </span>
                  </td>
                  <td>{t.type === 'transfer' ? '—' : categoryName(t.categoryId)}</td>
                  <td>
                    {t.type === 'transfer'
                      ? `${accountName(t.accountId)} → ${accountName(t.toAccountId)}`
                      : accountName(t.accountId)}
                  </td>
                  <td className={`tx-amount-col ${t.type === 'income' ? 'income' : 'expense'}`}>
                    <MoneyText
                      value={t.amount}
                      signed={t.type === 'income' ? true : t.type === 'expense' ? false : undefined}
                    />
                    {t.type === 'transfer' && <em className="tx-transfer-tag">transfer</em>}
                  </td>
                  <td className="tx-row-actions">
                    <button
                      type="button"
                      className="settings-btn"
                      onClick={() => setModal(t)}
                      aria-label={`Edit ${t.merchant || t.type}`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="settings-btn danger"
                      onClick={() => setDeleting(t)}
                      aria-label={`Delete ${t.merchant || t.type}`}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pageCount > 1 && (
        <div className="tx-pagination">
          <button
            type="button"
            className="settings-btn"
            disabled={safePage === 0}
            onClick={() => setPage(safePage - 1)}
          >
            ← Prev
          </button>
          <span>
            Page {safePage + 1} of {pageCount} · {filtered.length} transactions
          </span>
          <button
            type="button"
            className="settings-btn"
            disabled={safePage >= pageCount - 1}
            onClick={() => setPage(safePage + 1)}
          >
            Next →
          </button>
        </div>
      )}

      <TransactionModal
        isOpen={modal !== null}
        onClose={() => setModal(null)}
        onSave={saveTransaction}
        transaction={modal && modal !== 'new' ? modal : null}
        accounts={accounts}
        categories={categories}
        busy={createTxn.isPending || updateTxn.isPending}
      />

      <ConfirmDialog
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title={
          deleting?.bulk ? `Delete ${deleting.bulk.length} transactions?` : 'Delete transaction?'
        }
        message={
          deleting?.bulk
            ? 'This permanently removes the selected transactions.'
            : `Delete "${deleting?.merchant || deleting?.notes || 'this transaction'}"?`
        }
        confirmLabel="Delete"
        danger
      />

      <style>{`
        .tx-stats { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 16px; }
        .tx-stat { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; padding: 10px 16px; display: flex; flex-direction: column; gap: 2px; min-width: 120px; }
        .tx-stat span { font-size: 12px; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.04em; }
        .tx-stat-value { font-size: 18px; font-weight: 700; }
        .tx-stat-value.income { color: var(--color-success); }
        .tx-stat-value.expense { color: var(--color-danger); }
        .tx-filters { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
        .tx-filters input, .tx-filters select { min-width: 140px; }
        .tx-bulkbar { display: flex; align-items: center; gap: 10px; padding: 10px 14px; background: var(--color-primary-soft, var(--color-surface)); border: 1px solid var(--color-border); border-radius: 10px; margin-bottom: 12px; font-size: 13px; }
        .tx-table-wrap { overflow-x: auto; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; }
        .tx-table { width: 100%; border-collapse: collapse; font-size: 13px; }
        .tx-table th, .tx-table td { padding: 10px 12px; text-align: left; border-bottom: 1px solid var(--color-border); white-space: nowrap; }
        .tx-table th { color: var(--color-text-muted); font-size: 12px; text-transform: uppercase; letter-spacing: 0.04em; }
        .tx-desc { display: flex; flex-direction: column; }
        .tx-notes { color: var(--color-text-muted); font-style: normal; font-size: 12px; }
        .tx-amount-col.income { color: var(--color-success); }
        .tx-amount-col.expense { color: var(--color-danger); }
        .tx-transfer-tag { font-style: normal; font-size: 11px; color: var(--color-text-muted); margin-left: 6px; }
        .tx-row-actions { display: flex; gap: 6px; }
        .tx-pagination { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 14px; font-size: 13px; color: var(--color-text-muted); }
        .tx-error-state { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; padding: 20px 0; }
      `}</style>
    </PageContainer>
  )
}
