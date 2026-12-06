/* eslint-disable jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events -- overlay click-to-close and missing focus trap/Esc handling are deferred to the Modal primitive in Step 6 */
import { useEffect, useState } from 'react'
import { investmentTypes } from '../../data/sample/investments.js'
import { useSettings } from '../../hooks/useSettings.js'

const initialForm = () => ({ name: '', type: '', qty: '', avgPrice: '', currPrice: '' })

export default function InvestmentModal({ isOpen = false, onClose = () => {}, onSave = () => {} }) {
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

  const num = (value) => parseFloat(value) || 0

  const handleSave = () => {
    const next = {}
    if (!form.name.trim()) next.name = 'Enter an investment name'
    if (!form.type) next.type = 'Pick an asset class'
    if (!(num(form.qty) > 0)) next.qty = 'Enter quantity greater than 0'
    if (!(num(form.avgPrice) > 0)) next.avgPrice = 'Enter average buy price greater than 0'
    if (!(num(form.currPrice) > 0)) next.currPrice = 'Enter current price greater than 0'
    if (Object.keys(next).length > 0) {
      setErrors(next)
      return
    }
    onSave({
      name: form.name.trim(),
      type: form.type,
      qty: num(form.qty),
      avgPrice: num(form.avgPrice),
      currPrice: num(form.currPrice),
    })
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add investment</h2>
          <button type="button" className="close-btn" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div>
          <label htmlFor="inv-name">Investment name</label>
          <input
            id="inv-name"
            className="form-input"
            placeholder="e.g. HDFC Mid Cap Fund"
            value={form.name}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'inv-name-error' : undefined}
            onChange={(e) => update('name', e.target.value)}
          />
          {errors.name && (
            <div id="inv-name-error" className="field-error" role="alert">
              {errors.name}
            </div>
          )}
        </div>

        <div>
          <label htmlFor="inv-type">Asset class</label>
          <select
            id="inv-type"
            className="form-input"
            value={form.type}
            aria-invalid={Boolean(errors.type)}
            aria-describedby={errors.type ? 'inv-type-error' : undefined}
            onChange={(e) => update('type', e.target.value)}
          >
            <option value="">Select asset class</option>
            {investmentTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.type && (
            <div id="inv-type-error" className="field-error" role="alert">
              {errors.type}
            </div>
          )}
        </div>

        <div className="form-grid">
          <div>
            <label htmlFor="inv-qty">Quantity</label>
            <input
              id="inv-qty"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              className="form-input"
              placeholder="e.g. 40"
              value={form.qty}
              aria-invalid={Boolean(errors.qty)}
              aria-describedby={errors.qty ? 'inv-qty-error' : undefined}
              onChange={(e) => update('qty', e.target.value)}
            />
            {errors.qty && (
              <div id="inv-qty-error" className="field-error" role="alert">
                {errors.qty}
              </div>
            )}
          </div>
          <div>
            <label htmlFor="inv-avg">Avg buy price ({currencySymbol})</label>
            <input
              id="inv-avg"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              className="form-input"
              placeholder="e.g. 2380"
              value={form.avgPrice}
              aria-invalid={Boolean(errors.avgPrice)}
              aria-describedby={errors.avgPrice ? 'inv-avg-error' : undefined}
              onChange={(e) => update('avgPrice', e.target.value)}
            />
            {errors.avgPrice && (
              <div id="inv-avg-error" className="field-error" role="alert">
                {errors.avgPrice}
              </div>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="inv-curr">Current price ({currencySymbol})</label>
          <input
            id="inv-curr"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            className="form-input"
            placeholder="e.g. 2910"
            value={form.currPrice}
            aria-invalid={Boolean(errors.currPrice)}
            aria-describedby={errors.currPrice ? 'inv-curr-error' : undefined}
            onChange={(e) => update('currPrice', e.target.value)}
          />
          {errors.currPrice && (
            <div id="inv-curr-error" className="field-error" role="alert">
              {errors.currPrice}
            </div>
          )}
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={handleSave}>
            Add investment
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
