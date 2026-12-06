/* eslint-disable jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events -- overlay click-to-close and missing focus trap/Esc handling are deferred to the Modal primitive in Step 6 */
import { useEffect, useState } from 'react'
import { today } from '../../utils/clock.js'
import { transactionCategories } from '../../data/sample/transactionCategories.js'
import { sampleAccounts } from '../../data/sample/accounts.js'

const typeTabs = [
  { id: 'expense', label: 'Expense' },
  { id: 'income', label: 'Income' },
  { id: 'transfer', label: 'Transfer' },
]

const initialForm = () => ({
  type: 'expense',
  amount: '',
  categoryId: '',
  merchant: '',
  dateISO: today(),
  accountId: '',
  toAccountId: '',
  notes: '',
  recurring: false,
})

export default function TransactionModal({
  isOpen = false,
  onClose = () => {},
  onSave = () => {},
}) {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the form must reset every time the modal opens or closes
    setForm(initialForm())
    setErrors({})
  }, [isOpen])

  if (!isOpen) return null

  const update = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  const amountPaise = Math.round((parseFloat(form.amount) || 0) * 100)
  const isTransfer = form.type === 'transfer'

  const validate = () => {
    const next = {}
    if (!(amountPaise > 0)) next.amount = 'Enter an amount greater than 0'
    if (!isTransfer && !form.categoryId) next.categoryId = 'Pick a category'
    if (!form.accountId) next.accountId = 'Select an account'
    if (isTransfer) {
      if (!form.toAccountId) next.toAccountId = 'Select a destination account'
      else if (form.toAccountId === form.accountId)
        next.toAccountId = 'Destination must differ from the source account'
    }
    return next
  }

  const handleSave = () => {
    const nextErrors = validate()
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    onSave({
      type: form.type,
      amountPaise,
      categoryId: isTransfer ? null : form.categoryId,
      merchant: form.merchant.trim(),
      dateISO: form.dateISO,
      accountId: form.accountId,
      toAccountId: isTransfer ? form.toAccountId : null,
      notes: form.notes.trim(),
      recurring: form.recurring,
    })
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add transaction</h2>
          <button type="button" className="close-btn" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="type-tabs" role="tablist" aria-label="Transaction type">
          {typeTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={form.type === tab.id}
              className={`type-tab ${form.type === tab.id ? 'active' : ''}`}
              onClick={() => update('type', tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="amount-wrap">
          <label htmlFor="tx-amount">Amount</label>
          <input
            id="tx-amount"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            className="form-input amount-input"
            value={form.amount}
            aria-invalid={Boolean(errors.amount)}
            aria-describedby={errors.amount ? 'tx-amount-error' : undefined}
            onChange={(e) => update('amount', e.target.value)}
          />
          {errors.amount && (
            <div id="tx-amount-error" className="field-error" role="alert">
              {errors.amount}
            </div>
          )}
        </div>

        {!isTransfer && (
          <>
            <span className="field-label" id="tx-category-label">
              Category
            </span>
            <div
              className="category-grid"
              role="radiogroup"
              aria-labelledby="tx-category-label"
              aria-describedby={errors.categoryId ? 'tx-category-error' : undefined}
            >
              {transactionCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="radio"
                  aria-checked={form.categoryId === cat.id}
                  className={`category-item ${form.categoryId === cat.id ? 'active' : ''}`}
                  onClick={() => update('categoryId', cat.id)}
                >
                  <span aria-hidden="true">{cat.icon}</span>
                  {cat.label}
                </button>
              ))}
            </div>
            {errors.categoryId && (
              <div id="tx-category-error" className="field-error" role="alert">
                {errors.categoryId}
              </div>
            )}
          </>
        )}

        <div className="form-grid">
          <div>
            <label htmlFor="tx-merchant">Merchant</label>
            <input
              id="tx-merchant"
              className="form-input"
              value={form.merchant}
              onChange={(e) => update('merchant', e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="tx-date">Date</label>
            <input
              id="tx-date"
              type="date"
              className="form-input"
              value={form.dateISO}
              onChange={(e) => update('dateISO', e.target.value)}
            />
          </div>
        </div>

        <div className="form-grid">
          <div>
            <label htmlFor="tx-account">{isTransfer ? 'From account' : 'Account'}</label>
            <select
              id="tx-account"
              className="form-input"
              value={form.accountId}
              aria-invalid={Boolean(errors.accountId)}
              aria-describedby={errors.accountId ? 'tx-account-error' : undefined}
              onChange={(e) => update('accountId', e.target.value)}
            >
              <option value="">Select account</option>
              {sampleAccounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
            {errors.accountId && (
              <div id="tx-account-error" className="field-error" role="alert">
                {errors.accountId}
              </div>
            )}
          </div>
          {isTransfer && (
            <div>
              <label htmlFor="tx-to-account">To account</label>
              <select
                id="tx-to-account"
                className="form-input"
                value={form.toAccountId}
                aria-invalid={Boolean(errors.toAccountId)}
                aria-describedby={errors.toAccountId ? 'tx-to-account-error' : undefined}
                onChange={(e) => update('toAccountId', e.target.value)}
              >
                <option value="">Select account</option>
                {sampleAccounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name}
                  </option>
                ))}
              </select>
              {errors.toAccountId && (
                <div id="tx-to-account-error" className="field-error" role="alert">
                  {errors.toAccountId}
                </div>
              )}
            </div>
          )}
        </div>

        <div>
          <label htmlFor="tx-notes">Notes</label>
          <input
            id="tx-notes"
            className="form-input"
            placeholder="Add a note"
            value={form.notes}
            onChange={(e) => update('notes', e.target.value)}
          />
        </div>

        <div className="recurring-toggle">
          <label htmlFor="tx-recurring">Recurring payment</label>
          <button
            id="tx-recurring"
            type="button"
            role="switch"
            aria-checked={form.recurring}
            aria-label="Recurring payment"
            className={`toggle ${form.recurring ? 'active' : ''}`}
            onClick={() => update('recurring', !form.recurring)}
          >
            <span className="toggle-circle" aria-hidden="true"></span>
          </button>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={handleSave}>
            Save transaction
          </button>
        </div>

        <style>{`
          .modal-overlay {
            position: fixed;
            inset: 0;
            background: rgba(5, 6, 10, 0.65);
            display: grid;
            place-items: center;
            z-index: 20;
          }

          .modal-content {
            width: 460px;
            max-height: 94vh;
            overflow: auto;
            background: var(--surface);
            border: 1px solid var(--border);
            border-radius: 22px;
            padding: 26px;
            box-shadow: 0 30px 80px rgba(0, 0, 0, 0.4);
          }

          .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 16px;
          }

          .modal-header h2 {
            font-size: 20px;
            margin: 0;
          }

          .close-btn {
            cursor: pointer;
            color: var(--text-muted);
            font-size: 20px;
            background: none;
            border: none;
            padding: 4px 8px;
            border-radius: 8px;
          }

          .close-btn:hover {
            background: var(--surface-hover);
            color: var(--text);
          }

          .type-tabs {
            display: flex;
            gap: 2px;
            background: var(--bg);
            padding: 3px;
            border-radius: 10px;
            margin-bottom: 6px;
          }

          .type-tab {
            padding: 6px 16px;
            border-radius: 8px;
            color: var(--text-muted);
            font-weight: 600;
            cursor: pointer;
            background: transparent;
            border: none;
            font-size: 14px;
            transition: all 0.15s ease;
          }

          .type-tab:hover {
            color: var(--text);
          }

          .type-tab.active {
            background: var(--surface);
            color: var(--text);
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
          }

          .amount-wrap {
            margin: 10px 0 4px;
          }

          .amount-wrap label {
            display: block;
            text-align: center;
            color: var(--text-muted);
            font-size: 13px;
            margin-bottom: 6px;
          }

          .amount-input {
            text-align: center;
            font-size: 28px;
            font-weight: 700;
            letter-spacing: -0.5px;
            margin-bottom: 4px;
          }

          .field-label {
            display: block;
            color: var(--text);
            font-weight: 600;
            font-size: 13px;
            margin: 10px 0 8px;
          }

          .field-error {
            color: var(--danger, #ef4444);
            font-size: 12px;
            margin: -8px 0 10px;
          }

          .category-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 8px;
            margin-bottom: 12px;
          }

          .category-item {
            text-align: center;
            padding: 10px 4px;
            border: 1px solid var(--border);
            border-radius: 12px;
            font-size: 11px;
            color: var(--text-muted);
            cursor: pointer;
            transition: all 0.15s ease;
            background: var(--bg);
          }

          .category-item span {
            display: block;
            font-size: 20px;
            margin-bottom: 2px;
          }

          .category-item:hover {
            border-color: var(--border-strong);
          }

          .category-item.active {
            border-color: var(--primary);
            background: var(--primary-soft);
            color: var(--text);
          }

          .category-item:focus-visible,
          .type-tab:focus-visible,
          .close-btn:focus-visible,
          .toggle:focus-visible {
            outline: 2px solid var(--primary);
            outline-offset: 2px;
          }

          .form-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
          }

          label {
            display: block;
            color: var(--text);
            font-weight: 600;
            font-size: 13px;
            margin-bottom: 6px;
          }

          .form-input {
            width: 100%;
            padding: 9px 14px;
            border: 1px solid var(--border);
            border-radius: 10px;
            background: var(--bg);
            color: var(--text);
            font: inherit;
            margin-bottom: 12px;
            outline: none;
            transition: border-color 0.15s ease;
          }

          .form-input:focus {
            border-color: var(--primary);
            box-shadow: 0 0 0 3px rgba(99, 91, 255, 0.25);
          }

          select.form-input {
            appearance: auto;
          }

          .recurring-toggle {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin: 4px 0 18px;
          }

          .recurring-toggle label {
            margin: 0;
            font-weight: 500;
          }

          .toggle {
            width: 38px;
            height: 22px;
            border-radius: 20px;
            background: var(--border);
            position: relative;
            cursor: pointer;
            transition: background 0.15s ease;
            border: none;
            padding: 0;
          }

          .toggle::after {
            content: '';
            position: absolute;
            left: 3px;
            top: 3px;
            width: 16px;
            height: 16px;
            border-radius: 50%;
            background: #fff;
            transition: transform 0.15s ease;
          }

          .toggle.active {
            background: var(--primary);
          }

          .toggle.active::after {
            transform: translateX(16px);
          }

          .modal-actions {
            display: flex;
            gap: 10px;
          }

          .btn-secondary,
          .btn-primary {
            padding: 9px 14px;
            border-radius: 10px;
            font-weight: 500;
            cursor: pointer;
            font-size: 14px;
            transition: all 0.15s ease;
          }

          .btn-secondary {
            flex: 1;
            background: var(--surface);
            border: 1px solid var(--border);
            color: var(--text);
          }

          .btn-secondary:hover {
            background: var(--surface-hover);
          }

          .btn-primary {
            flex: 2;
            background: var(--primary);
            border: 1px solid var(--primary);
            color: #fff;
            font-weight: 600;
          }

          .btn-primary:hover {
            background: #7468FF;
          }

          @media (max-width: 480px) {
            .modal-content {
              width: 90%;
              padding: 20px;
            }

            .category-grid {
              grid-template-columns: repeat(2, 1fr);
            }

            .form-grid {
              grid-template-columns: 1fr;
            }
          }
        `}</style>
      </div>
    </div>
  )
}
