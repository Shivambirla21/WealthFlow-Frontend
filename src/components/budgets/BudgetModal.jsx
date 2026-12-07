import { useState } from 'react'
import Modal from '../ui/Modal.jsx'
import MoneyInput from '../ui/MoneyInput.jsx'

export default function BudgetModal({
  isOpen,
  onClose,
  onSave,
  categories = [],
  month,
  initial = null,
  busy = false,
}) {
  const [form, setForm] = useState({
    categoryId: initial?.categoryId ?? '',
    limit: initial?.limit ?? null,
  })
  const [prevKey, setPrevKey] = useState(null)
  const key = isOpen ? (initial?.id ?? `${month}-${form.categoryId}`) : null
  if (key !== prevKey) {
    setPrevKey(key)
    if (isOpen) setForm({ categoryId: initial?.categoryId ?? '', limit: initial?.limit ?? null })
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initial ? 'Edit budget' : 'New budget'}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onSave({ categoryId: form.categoryId, limit: form.limit })
        }}
      >
        <div className="bud-form">
          <label className="bud-field">
            <span>Category</span>
            <select
              className="settings-select"
              value={form.categoryId}
              onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
              required
            >
              <option value="">Select category…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="bud-field" htmlFor="bud-limit">
            <span>Monthly limit</span>
            <MoneyInput
              id="bud-limit"
              value={form.limit}
              onChange={(paise) => setForm((f) => ({ ...f, limit: paise }))}
            />
          </label>
        </div>
        <div className="bud-actions">
          <button type="button" className="settings-btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            className="settings-btn primary"
            disabled={busy || !form.categoryId || !form.limit}
          >
            {initial ? 'Save changes' : 'Create budget'}
          </button>
        </div>
      </form>
      <style>{`
        .bud-form { display: flex; flex-direction: column; gap: 12px; }
        .bud-field { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600; }
        .bud-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px; }
      `}</style>
    </Modal>
  )
}

