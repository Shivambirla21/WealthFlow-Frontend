import { useMemo, useState } from 'react'
import PageContainer from '../components/layout/PageContainer.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import Modal from '../components/ui/Modal.jsx'
import MoneyInput from '../components/ui/MoneyInput.jsx'
import MoneyText from '../components/ui/MoneyText.jsx'
import DateInput from '../components/ui/DateInput.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import {
  useRecurringItems,
  useCreateRecurringItem,
  useUpdateRecurringItem,
  useRemoveRecurringItem,
} from '../hooks/queries/useRecurring.js'
import { useAccounts } from '../hooks/queries/useAccounts.js'
import { useCategories } from '../hooks/queries/useCategories.js'
import { useCreateTransaction } from '../hooks/queries/useTransactions.js'
import {
  recurringStatus,
  effectiveNextDue,
  shiftOccurrence,
  monthlyEquivalent,
  totalMonthlyRecurring,
  recurringCalendar,
} from '../domain/recurring.js'
import { today } from '../utils/clock.js'
import { formatDate } from '../utils/date.js'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'
import { useToast } from '../hooks/useToast.js'

const BILLING = [
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
]

const STATUS_ORDER = ['overdue', 'upcoming', 'paid']
const STATUS_LABEL = { overdue: 'Overdue', upcoming: 'Upcoming', paid: 'Paid' }

const EMPTY_FORM = {
  name: '',
  amount: null,
  billing: 'monthly',
  nextDueDate: today(),
  accountId: '',
  categoryId: '',
  variable: false,
}

function RecurringForm({ initial, onSubmit, onCancel, busy, accounts, categories }) {
  const [form, setForm] = useState(initial)
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit({
          name: form.name.trim(),
          amount: form.amount,
          billing: form.billing,
          nextDueDate: form.nextDueDate,
          accountId: form.accountId || undefined,
          categoryId: form.categoryId || undefined,
          variable: form.variable,
        })
      }}
    >
      <div className="rec-form">
        <label className="rec-field">
          <span>Name</span>
          <input
            className="settings-input"
            value={form.name}
            onChange={(e) => set('name')(e.target.value)}
            required
          />
        </label>
        <label className="rec-field" htmlFor="rec-amount">
          <span>Amount</span>
          <MoneyInput id="rec-amount" value={form.amount} onChange={set('amount')} />
        </label>
        <label className="rec-field">
          <span>Billing</span>
          <select
            className="settings-select"
            value={form.billing}
            onChange={(e) => set('billing')(e.target.value)}
          >
            {BILLING.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </select>
        </label>
        <label className="rec-field" htmlFor="rec-due">
          <span>Next due</span>
          <DateInput
            id="rec-due"
            value={form.nextDueDate}
            onChange={(e) => set('nextDueDate')(e.target.value)}
          />
        </label>
        <label className="rec-field">
          <span>Account</span>
          <select
            className="settings-select"
            value={form.accountId}
            onChange={(e) => set('accountId')(e.target.value)}
          >
            <option value="">None</option>
            {accounts
              .filter((a) => !a.archived)
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
          </select>
        </label>
        <label className="rec-field">
          <span>Category</span>
          <select
            className="settings-select"
            value={form.categoryId}
            onChange={(e) => set('categoryId')(e.target.value)}
          >
            <option value="">None</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="rec-check">
          <input
            type="checkbox"
            checked={form.variable}
            onChange={(e) => set('variable')(e.target.checked)}
          />
          Variable amount
        </label>
      </div>
      <div className="rec-actions">
        <button type="button" className="settings-btn" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="submit"
          className="settings-btn primary"
          disabled={busy || !form.name.trim() || !form.amount}
        >
          {initial._editing ? 'Save changes' : 'Add recurring'}
        </button>
      </div>
    </form>
  )
}

export default function RecurringPage() {
  useDocumentTitle('Recurring')
  const { data: items = [], isLoading, isError, refetch } = useRecurringItems()
  const { data: accounts = [] } = useAccounts()
  const { data: categories = [] } = useCategories()
  const createItem = useCreateRecurringItem()
  const updateItem = useUpdateRecurringItem()
  const removeItem = useRemoveRecurringItem()
  const createTxn = useCreateTransaction()
  const toast = useToast()

  const [modal, setModal] = useState(null) // null | 'new' | item
  const [deleting, setDeleting] = useState(null)

  const active = useMemo(() => items.filter((i) => i.active), [items])
  const paused = useMemo(() => items.filter((i) => !i.active), [items])

  const asOf = today()
  const grouped = useMemo(() => {
    const map = new Map(STATUS_ORDER.map((s) => [s, []]))
    for (const item of active) {
      const status = recurringStatus(item, { asOf })
      map.get(status)?.push(item) ?? map.get('upcoming').push(item)
    }
    return [...map.entries()].filter(([, list]) => list.length > 0)
  }, [active, asOf])

  const calendar = useMemo(() => recurringCalendar(active, { asOf, days: 42 }), [active, asOf])
  const calendarCount = useMemo(
    () => Object.values(calendar).reduce((sum, list) => sum + list.length, 0),
    [calendar],
  )
  const monthlyTotal = useMemo(() => totalMonthlyRecurring(active), [active])

  const submit = (form) => {
    const payload = { ...form, active: true, history: [] }
    if (modal && modal !== 'new') {
      updateItem.mutate({ id: modal.id, patch: payload }, { onSuccess: () => setModal(null) })
    } else {
      createItem.mutate(payload, {
        onSuccess: () => {
          setModal(null)
          toast({ message: 'Recurring payment added', type: 'success' })
        },
      })
    }
  }

  const markPaid = (item) => {
    const stored = item.nextDueDate
    // Next due = first occurrence after the paid one: roll the stored
    // date forward one period (or to today+ if already past).
    let nextDue = shiftOccurrence(stored, item.billing, 1)
    if (stored < asOf) nextDue = effectiveNextDue({ ...item, nextDueDate: stored }, { asOf })
    const entry = {
      date: today(),
      amount: item.amount,
      note: 'Marked paid',
    }
    updateItem.mutate(
      {
        id: item.id,
        patch: {
          nextDueDate: nextDue,
          history: [...(item.history ?? []), entry],
        },
      },
      {
        onSuccess: () => {
          if (item.accountId) {
            createTxn.mutate({
              type: 'expense',
              amount: item.amount,
              date: today(),
              accountId: item.accountId,
              categoryId: item.categoryId,
              merchant: item.name,
              notes: 'Recurring payment',
            })
          }
          toast({ message: `${item.name} marked paid`, type: 'success' })
        },
      },
    )
  }

  const togglePause = (item) => updateItem.mutate({ id: item.id, patch: { active: !item.active } })

  const row = (item) => {
    const status = item.active ? recurringStatus(item, { asOf }) : 'paused'
    return (
      <li key={item.id} className={`rec-row status-${status}`}>
        <div className="rec-main">
          <span className="rec-name">
            {item.name}
            {item.variable && <em className="rec-var">variable</em>}
          </span>
          <span className="rec-meta">
            {item.billing} · due {formatDate(item.nextDueDate)}
            {item.accountId
              ? ` · ${accounts.find((a) => a.id === item.accountId)?.name ?? ''}`
              : ''}
          </span>
        </div>
        <MoneyText value={monthlyEquivalent(item.amount, item.billing)} className="rec-amount" />
        <span className={`rec-status status-${status}`}>{STATUS_LABEL[status] ?? 'Paused'}</span>
        <span className="rec-actions">
          {item.active && (
            <button type="button" className="settings-btn" onClick={() => markPaid(item)}>
              Mark paid
            </button>
          )}
          <button
            type="button"
            className="settings-btn"
            onClick={() => setModal(item)}
            aria-label={`Edit ${item.name}`}
          >
            Edit
          </button>
          <button type="button" className="settings-btn" onClick={() => togglePause(item)}>
            {item.active ? 'Pause' : 'Resume'}
          </button>
          <button
            type="button"
            className="settings-btn danger"
            onClick={() => setDeleting(item)}
            aria-label={`Delete ${item.name}`}
          >
            Delete
          </button>
        </span>
      </li>
    )
  }

  return (
    <PageContainer>
      <PageHeader
        title="Recurring"
        subtitle="Subscriptions, bills and EMIs"
        showSearch={false}
        showAddButton
        addButtonText="Add recurring"
        onAddClick={() => setModal('new')}
      />

      <div className="rec-stats">
        <div className="rec-stat">
          <span>Monthly equivalent</span>
          <MoneyText value={Math.round(monthlyTotal)} className="rec-stat-value" />
        </div>
        <div className="rec-stat">
          <span>Active items</span>
          <span className="rec-stat-value">{active.length}</span>
        </div>
        <div className="rec-stat">
          <span>Due in 42 days</span>
          <span className="rec-stat-value">{calendarCount}</span>
        </div>
      </div>

      {isLoading && <p className="settings-hint">Loading recurring payments…</p>}
      {isError && (
        <div className="rec-error">
          <p>Couldn't load recurring payments.</p>
          <button type="button" className="settings-btn" onClick={() => refetch()}>
            Retry
          </button>
        </div>
      )}
      {!isLoading && !isError && items.length === 0 && (
        <div className="rec-empty">
          <p>No recurring payments yet.</p>
          <button type="button" className="settings-btn primary" onClick={() => setModal('new')}>
            Add your first recurring payment
          </button>
        </div>
      )}

      {grouped.map(([status, list]) => (
        <section key={status} className="rec-group">
          <h2>{STATUS_LABEL[status]}</h2>
          <ul className="rec-list">{list.map(row)}</ul>
        </section>
      ))}

      {paused.length > 0 && (
        <section className="rec-group">
          <h2>Paused</h2>
          <ul className="rec-list">{paused.map(row)}</ul>
        </section>
      )}

      <Modal
        isOpen={modal !== null}
        onClose={() => setModal(null)}
        title={modal && modal !== 'new' ? 'Edit recurring payment' : 'Add recurring payment'}
      >
        <RecurringForm
          key={modal && modal !== 'new' ? modal.id : 'new'}
          initial={
            modal && modal !== 'new'
              ? {
                  ...EMPTY_FORM,
                  ...modal,
                  _editing: true,
                }
              : EMPTY_FORM
          }
          onSubmit={submit}
          onCancel={() => setModal(null)}
          busy={createItem.isPending || updateItem.isPending}
          accounts={accounts}
          categories={categories}
        />
      </Modal>

      <ConfirmDialog
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          removeItem.mutate(deleting.id, {
            onSuccess: () => toast({ message: 'Recurring payment deleted', type: 'success' }),
          })
          setDeleting(null)
        }}
        title="Delete recurring payment?"
        message={`Delete "${deleting?.name}"? Its payment history is kept on past transactions.`}
        confirmLabel="Delete"
        danger
      />
    </PageContainer>
  )
}
