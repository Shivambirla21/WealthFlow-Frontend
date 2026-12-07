import { useState } from 'react'
import Modal from '../ui/Modal.jsx'
import MoneyInput from '../ui/MoneyInput.jsx'
import DateInput from '../ui/DateInput.jsx'
import { today } from '../../utils/clock.js'

const TYPE_TABS = [
  { id: 'expense', label: 'Expense' },
  { id: 'income', label: 'Income' },
  { id: 'transfer', label: 'Transfer' },
]

const EMPTY = {
  type: 'expense',
  amount: null,
  categoryId: '',
  merchant: '',
  date: today(),
  accountId: '',
  toAccountId: '',
  notes: '',
  split: false,
  parts: [{ amount: null, categoryId: '' }],
}

function fromTransaction(txn) {
  if (!txn) return EMPTY
  return {
    type: txn.type,
    amount: txn.amount,
    categoryId: txn.categoryId ?? '',
    merchant: txn.merchant ?? '',
    date: txn.date,
    accountId: txn.accountId,
    toAccountId: txn.toAccountId ?? '',
    notes: txn.notes ?? '',
    split: false,
    parts: [{ amount: txn.amount, categoryId: txn.categoryId ?? '' }],
  }
}

export default function TransactionModal({
  isOpen,
  onClose,
  onSave,
  transaction = null,
  accounts = [],
  categories = [],
  busy = false,
}) {
  const [form, setForm] = useState(() => fromTransaction(transaction))
  const [errors, setErrors] = useState({})
  // Re-key the inner form when the modal target changes.
  const [prevKey, setPrevKey] = useState(null)
  const key = isOpen ? (transaction?.id ?? 'new') : null
  if (key !== prevKey) {
    setPrevKey(key)
    if (isOpen) {
      setForm(fromTransaction(transaction))
      setErrors({})
    }
  }

  const isTransfer = form.type === 'transfer'
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))
  const incomeCats = categories.filter((c) => c.kind === 'income' || !c.kind)
  const catOptions =
    form.type === 'income' ? incomeCats : categories.filter((c) => c.kind !== 'income')

  const validate = () => {
    const e = {}
    if (!form.amount || form.amount <= 0) e.amount = 'Enter an amount greater than 0'
    if (!isTransfer && !form.categoryId) e.categoryId = 'Pick a category'
    if (!form.accountId) e.accountId = 'Select an account'
    if (isTransfer) {
      if (!form.toAccountId) e.toAccountId = 'Select a destination account'
      else if (form.toAccountId === form.accountId)
        e.toAccountId = 'Destination must differ from the source'
    }
    if (form.split && !isTransfer) {
      const sum = form.parts.reduce((s, p) => s + (p.amount ?? 0), 0)
      if (form.parts.length < 2) e.split = 'Add at least two parts'
      else if (sum !== form.amount)
        e.split = `Parts must add up to the total (off by ${Math.abs(sum - form.amount)})`
      else if (form.parts.some((p) => !p.categoryId)) e.split = 'Every part needs a category'
    }
    return e
  }

  const submit = () => {
    const e = validate()
    if (Object.keys(e).length) {
      setErrors(e)
      return
    }
    const base = {
      type: form.type,
      amount: form.amount,
      date: form.date,
      accountId: form.accountId,
      toAccountId: isTransfer ? form.toAccountId : undefined,
      categoryId: isTransfer ? undefined : form.categoryId,
      merchant: form.merchant.trim() || undefined,
      notes: form.notes.trim() || undefined,
    }
    if (form.split && !isTransfer) {
      onSave({
        ...base,
        parts: form.parts.map((p) => ({ amount: p.amount, categoryId: p.categoryId })),
      })
    } else {
      onSave(base)
    }
  }

  const setPart = (i, patch) =>
    setForm((f) => ({
      ...f,
      parts: f.parts.map((p, j) => (j === i ? { ...p, ...patch } : p)),
    }))

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={transaction ? 'Edit transaction' : 'Add transaction'}
    >
      <div className="tx-form">
        <div className="tx-type-tabs" role="tablist" aria-label="Transaction type">
          {TYPE_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={form.type === t.id}
              className={`tx-type-tab${form.type === t.id ? ' active' : ''}`}
              onClick={() => {
                set('type')(t.id)
                setErrors({})
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <label className="tx-field">
          <span>Amount</span>
          <MoneyInput
            value={form.amount}
            onChange={set('amount')}
            aria-invalid={Boolean(errors.amount)}
          />
          {errors.amount && <em className="tx-error">{errors.amount}</em>}
        </label>

        <label className="tx-field" htmlFor="tx-date">
          <span>Date</span>
          <DateInput id="tx-date" value={form.date} onChange={(e) => set('date')(e.target.value)} />
        </label>

        <label className="tx-field">
          <span>Account</span>
          <select
            className="settings-select"
            value={form.accountId}
            onChange={(e) => set('accountId')(e.target.value)}
          >
            <option value="">Select account…</option>
            {accounts
              .filter((a) => !a.archived)
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
          </select>
          {errors.accountId && <em className="tx-error">{errors.accountId}</em>}
        </label>

        {isTransfer ? (
          <label className="tx-field">
            <span>To account</span>
            <select
              className="settings-select"
              value={form.toAccountId}
              onChange={(e) => set('toAccountId')(e.target.value)}
            >
              <option value="">Select destination…</option>
              {accounts
                .filter((a) => !a.archived && a.id !== form.accountId)
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
            </select>
            {errors.toAccountId && <em className="tx-error">{errors.toAccountId}</em>}
          </label>
        ) : (
          <>
            <label className="tx-field">
              <span>Category</span>
              <select
                className="settings-select"
                value={form.categoryId}
                onChange={(e) => set('categoryId')(e.target.value)}
              >
                <option value="">Select category…</option>
                {catOptions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && <em className="tx-error">{errors.categoryId}</em>}
            </label>

            {!form.split && (
              <label className="tx-check">
                <input
                  type="checkbox"
                  checked={form.split}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      split: e.target.checked,
                      parts: e.target.checked
                        ? [
                            { amount: null, categoryId: f.categoryId },
                            { amount: null, categoryId: '' },
                          ]
                        : f.parts.slice(0, 1),
                    }))
                  }
                />
                Split across categories
              </label>
            )}

            {form.split && (
              <div className="tx-split">
                <span className="tx-split-title">Split parts</span>
                {form.parts.map((p, i) => (
                  <div key={i} className="tx-split-row">
                    <MoneyInput
                      aria-label={`Part ${i + 1} amount`}
                      value={p.amount}
                      onChange={(paise) => setPart(i, { amount: paise })}
                    />
                    <select
                      className="settings-select"
                      aria-label={`Part ${i + 1} category`}
                      value={p.categoryId}
                      onChange={(e) => setPart(i, { categoryId: e.target.value })}
                    >
                      <option value="">Category…</option>
                      {catOptions.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    {form.parts.length > 2 && (
                      <button
                        type="button"
                        className="settings-btn"
                        aria-label={`Remove part ${i + 1}`}
                        onClick={() =>
                          setForm((f) => ({ ...f, parts: f.parts.filter((_, j) => j !== i) }))
                        }
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  className="settings-btn"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      parts: [...f.parts, { amount: null, categoryId: '' }],
                    }))
                  }
                >
                  + Add part
                </button>
                {errors.split && <em className="tx-error">{errors.split}</em>}
              </div>
            )}
          </>
        )}

        <label className="tx-field">
          <span>Merchant / payee</span>
          <input
            className="settings-input"
            value={form.merchant}
            onChange={(e) => set('merchant')(e.target.value)}
          />
        </label>

        <label className="tx-field">
          <span>Notes</span>
          <input
            className="settings-input"
            value={form.notes}
            onChange={(e) => set('notes')(e.target.value)}
          />
        </label>

        <div className="tx-actions">
          <button type="button" className="settings-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="settings-btn primary" disabled={busy} onClick={submit}>
            {transaction ? 'Save changes' : 'Add transaction'}
          </button>
        </div>
      </div>

      <style>{`
        .tx-form { display: flex; flex-direction: column; gap: 12px; }
        .tx-type-tabs { display: flex; gap: 6px; }
        .tx-type-tab { flex: 1; padding: 8px; border: 1px solid var(--color-border); background: var(--color-surface); color: var(--color-text-muted); border-radius: 10px; font: inherit; font-weight: 600; cursor: pointer; }
        .tx-type-tab.active { background: var(--color-primary); border-color: var(--color-primary); color: #fff; }
        .tx-field { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600; }
        .tx-error { color: var(--color-danger); font-style: normal; font-size: 12px; }
        .tx-check { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; }
        .tx-split { display: flex; flex-direction: column; gap: 8px; padding: 10px; border: 1px dashed var(--color-border); border-radius: 10px; }
        .tx-split-title { font-size: 12px; font-weight: 700; text-transform: uppercase; color: var(--color-text-muted); }
        .tx-split-row { display: flex; gap: 8px; align-items: center; }
        .tx-split-row .settings-select { flex: 1; }
        .tx-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 6px; }
      `}</style>
    </Modal>
  )
}
