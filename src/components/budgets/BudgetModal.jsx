/* eslint-disable jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events -- overlay click-to-close and missing focus trap/Esc handling are deferred to the Modal primitive in Step 6 */
import { useEffect, useState } from 'react'
import { budgetCategories } from '../../data/sample/budgets.js'
import { useSettings } from '../../hooks/useSettings.js'

const initialForm = () => ({ categoryId: '', amount: '' })

export default function BudgetModal({ isOpen = false, onClose = () => {}, onSave = () => {} }) {
  const { currencySymbol } = useSettings()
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

  const budget = Math.round((parseFloat(form.amount) || 0) * 100) / 100

  const handleSave = () => {
    const next = {}
    if (!form.categoryId) next.categoryId = 'Pick a category'
    if (!(budget > 0)) next.amount = 'Enter a budget greater than 0'
    if (Object.keys(next).length > 0) {
      setErrors(next)
      return
    }
    const category = budgetCategories.find((cat) => cat.id === form.categoryId)
    onSave({
      categoryId: form.categoryId,
      name: category.name,
      icon: category.icon,
      budget,
      spent: 0,
    })
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create budget</h2>
          <button type="button" className="close-btn" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div>
          <label htmlFor="budget-category">Category</label>
          <select
            id="budget-category"
            className="form-input"
            value={form.categoryId}
            aria-invalid={Boolean(errors.categoryId)}
            aria-describedby={errors.categoryId ? 'budget-category-error' : undefined}
            onChange={(e) => update('categoryId', e.target.value)}
          >
            <option value="">Select category</option>
            {budgetCategories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.icon} {cat.name}
              </option>
            ))}
          </select>
          {errors.categoryId && (
            <div id="budget-category-error" className="field-error" role="alert">
              {errors.categoryId}
            </div>
          )}
        </div>

        <div>
          <label htmlFor="budget-amount">Monthly budget ({currencySymbol})</label>
          <input
            id="budget-amount"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            className="form-input"
            placeholder="e.g. 8000"
            value={form.amount}
            aria-invalid={Boolean(errors.amount)}
            aria-describedby={errors.amount ? 'budget-amount-error' : undefined}
            onChange={(e) => update('amount', e.target.value)}
          />
          {errors.amount && (
            <div id="budget-amount-error" className="field-error" role="alert">
              {errors.amount}
            </div>
          )}
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={handleSave}>
            Create budget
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
            width: 420px;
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
            margin-bottom: 18px;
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

          .close-btn:focus-visible,
          .btn-secondary:focus-visible,
          .btn-primary:focus-visible {
            outline: 2px solid var(--primary);
            outline-offset: 2px;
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
            margin-bottom: 14px;
            outline: none;
            transition: border-color 0.15s ease;
          }

          .form-input:focus {
            border-color: var(--primary);
            box-shadow: 0 0 0 3px rgba(99, 91, 255, 0.25);
          }

          .field-error {
            color: var(--danger, #ef4444);
            font-size: 12px;
            margin: -8px 0 10px;
          }

          .modal-actions {
            display: flex;
            gap: 10px;
            margin-top: 6px;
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
          }
        `}</style>
      </div>
    </div>
  )
}
