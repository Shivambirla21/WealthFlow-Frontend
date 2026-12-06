/* eslint-disable jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events -- overlay click-to-close and missing focus trap/Esc handling are deferred to the Modal primitive in Step 6 */
import { useEffect, useState } from 'react'
import { now } from '../../utils/clock.js'
import { goalColors, goalIcons } from '../../data/sample/goals.js'
import { useSettings } from '../../hooks/useSettings.js'

const initialForm = () => ({
  name: '',
  icon: goalIcons[0],
  target: '',
  monthly: '',
})

function formatTargetDate(months) {
  const d = now()
  const target = new Date(d.getFullYear(), d.getMonth() + months, 1)
  return target.toLocaleString('en-IN', { month: 'short', year: 'numeric' })
}

export default function GoalModal({ isOpen = false, onClose = () => {}, onSave = () => {} }) {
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

  const target = Math.round((parseFloat(form.target) || 0) * 100) / 100
  const monthly = Math.round((parseFloat(form.monthly) || 0) * 100) / 100

  const handleSave = () => {
    const next = {}
    if (!form.name.trim()) next.name = 'Enter a goal name'
    if (!(target > 0)) next.target = 'Enter a target amount greater than 0'
    if (!(monthly > 0)) next.monthly = 'Enter a monthly contribution greater than 0'
    if (Object.keys(next).length > 0) {
      setErrors(next)
      return
    }
    const months = Math.max(1, Math.ceil(target / monthly))
    onSave({
      name: form.name.trim(),
      icon: form.icon,
      current: 0,
      target,
      monthly,
      startMonth: now().getMonth(),
      targetDate: formatTargetDate(months),
      color: goalColors[months % goalColors.length],
    })
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create goal</h2>
          <button type="button" className="close-btn" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div>
          <label htmlFor="goal-name">Goal name</label>
          <input
            id="goal-name"
            className="form-input"
            placeholder="e.g. Emergency Fund"
            value={form.name}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'goal-name-error' : undefined}
            onChange={(e) => update('name', e.target.value)}
          />
          {errors.name && (
            <div id="goal-name-error" className="field-error" role="alert">
              {errors.name}
            </div>
          )}
        </div>

        <div>
          <label htmlFor="goal-icon">Icon</label>
          <select
            id="goal-icon"
            className="form-input"
            value={form.icon}
            onChange={(e) => update('icon', e.target.value)}
          >
            {goalIcons.map((icon) => (
              <option key={icon} value={icon}>
                {icon}
              </option>
            ))}
          </select>
        </div>

        <div className="form-grid">
          <div>
            <label htmlFor="goal-target">Target amount ({currencySymbol})</label>
            <input
              id="goal-target"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              className="form-input"
              placeholder="e.g. 200000"
              value={form.target}
              aria-invalid={Boolean(errors.target)}
              aria-describedby={errors.target ? 'goal-target-error' : undefined}
              onChange={(e) => update('target', e.target.value)}
            />
            {errors.target && (
              <div id="goal-target-error" className="field-error" role="alert">
                {errors.target}
              </div>
            )}
          </div>
          <div>
            <label htmlFor="goal-monthly">Monthly contribution ({currencySymbol})</label>
            <input
              id="goal-monthly"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              className="form-input"
              placeholder="e.g. 10000"
              value={form.monthly}
              aria-invalid={Boolean(errors.monthly)}
              aria-describedby={errors.monthly ? 'goal-monthly-error' : undefined}
              onChange={(e) => update('monthly', e.target.value)}
            />
            {errors.monthly && (
              <div id="goal-monthly-error" className="field-error" role="alert">
                {errors.monthly}
              </div>
            )}
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={handleSave}>
            Create goal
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

          .form-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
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

            .form-grid {
              grid-template-columns: 1fr;
            }
          }
        `}</style>
      </div>
    </div>
  )
}
