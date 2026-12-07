import { useState } from 'react'
import Modal from '../ui/Modal.jsx'
import ConfirmDialog from '../ui/ConfirmDialog.jsx'
import {
  useCategories,
  useCreateCategory,
  useRemoveCategory,
  useUpdateCategory,
} from '../../hooks/queries/useCategories.js'
import { SettingsCard } from './controls.jsx'
import { useToast } from '../../hooks/useToast.js'

const ICONS = ['🍔', '🏠', '🚗', '🛍', '🎬', '💡', '❤️', '💊', '🎓', '✈️', '💼', '📱', '🧾', '➕']
const COLORS = [
  'var(--color-primary)',
  'var(--color-secondary)',
  'var(--color-warning)',
  'var(--color-danger)',
  'var(--color-chart-violet)',
  'var(--color-chart-info)',
  'var(--color-success-text)',
  'var(--color-accent-pink)',
  'var(--color-text-muted)',
]

const EMPTY_FORM = { name: '', kind: 'expense', icon: '➕', color: COLORS[0] }

function CategoryForm({ initial, onSubmit, onCancel, busy, extraActions }) {
  const [form, setForm] = useState(initial ?? EMPTY_FORM)
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(form)
      }}
    >
      <div className="settings-row">
        <div>
          <b>Name</b>
        </div>
        <input
          className="settings-input"
          aria-label="Category name"
          value={form.name}
          onChange={set('name')}
          required
        />
      </div>
      <div className="settings-row">
        <div>
          <b>Type</b>
        </div>
        <select
          className="settings-select"
          aria-label="Category type"
          value={form.kind}
          onChange={set('kind')}
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
      </div>
      <div className="settings-row">
        <div>
          <b>Icon</b>
        </div>
        <div className="settings-swatches" role="group" aria-label="Icon">
          {ICONS.map((i) => (
            <button
              key={i}
              type="button"
              className="settings-swatch"
              style={{ background: 'var(--color-bg)', fontSize: 16 }}
              aria-pressed={form.icon === i}
              aria-label={`Icon ${i}`}
              onClick={() => setForm((f) => ({ ...f, icon: i }))}
            >
              {i}
            </button>
          ))}
        </div>
      </div>
      <div className="settings-row">
        <div>
          <b>Colour</b>
        </div>
        <div className="settings-swatches" role="group" aria-label="Colour">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              className="settings-swatch"
              style={{ background: c }}
              aria-pressed={form.color === c}
              aria-label={`Colour ${c}`}
              onClick={() => setForm((f) => ({ ...f, color: c }))}
            >
              {form.color === c ? '✓' : ''}
            </button>
          ))}
        </div>
      </div>
      <div className="settings-actions">
        {extraActions}
        <button type="button" className="settings-btn" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="settings-btn primary" disabled={busy || !form.name.trim()}>
          {initial ? 'Save changes' : 'Add category'}
        </button>
      </div>
    </form>
  )
}

export default function SettingsCategories() {
  const { data: categories = [], isLoading, isError, refetch } = useCategories()
  const createCategory = useCreateCategory()
  const updateCategory = useUpdateCategory()
  const removeCategory = useRemoveCategory()
  const toast = useToast()

  const [editing, setEditing] = useState(null) // null | 'new' | category
  const [deleting, setDeleting] = useState(null)

  const submit = (form) => {
    const payload = {
      name: form.name.trim(),
      kind: form.kind,
      icon: form.icon,
      color: form.color,
    }
    if (editing === 'new') {
      createCategory.mutate(payload, {
        onSuccess: () => {
          setEditing(null)
          toast({ message: 'Category added', type: 'success' })
        },
      })
    } else {
      updateCategory.mutate(
        { id: editing.id, patch: payload },
        {
          onSuccess: () => {
            setEditing(null)
            toast({ message: 'Category updated', type: 'success' })
          },
        },
      )
    }
  }

  const archive = (cat) =>
    updateCategory.mutate(
      { id: cat.id, patch: { archived: !cat.archived } },
      {
        onSuccess: () =>
          toast({ message: cat.archived ? 'Category restored' : 'Category archived' }),
      },
    )

  return (
    <SettingsCard title="Categories" subtitle="Organize how your transactions are grouped.">
      {isLoading && <p className="settings-hint">Loading categories…</p>}
      {isError && (
        <div className="settings-row">
          <p className="settings-hint">Couldn't load categories.</p>
          <button type="button" className="settings-btn" onClick={() => refetch()}>
            Retry
          </button>
        </div>
      )}
      {!isLoading && !isError && categories.length === 0 && (
        <p className="settings-hint">No categories yet.</p>
      )}
      <div className="settings-category-grid">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`settings-category-card${cat.archived ? ' archived' : ''}`}
            onClick={() => setEditing(cat)}
          >
            <span
              className="cat-icon"
              style={{ background: `${cat.color ?? 'var(--color-primary)'}33` }}
              aria-hidden="true"
            >
              {cat.icon ?? '🏷'}
            </span>
            <span className="cat-name">{cat.name}</span>
            <span className="cat-dot" style={{ background: cat.color }} aria-hidden="true" />
            <span className="cat-kind">{cat.kind}</span>
          </button>
        ))}
      </div>
      <div className="settings-actions start">
        <button type="button" className="settings-btn primary" onClick={() => setEditing('new')}>
          + New category
        </button>
      </div>

      <Modal
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'New category' : 'Edit category'}
      >
        {editing && editing !== 'new' && (
          <CategoryForm
            key={editing.id}
            initial={{
              name: editing.name,
              kind: editing.kind,
              icon: editing.icon ?? '➕',
              color: editing.color ?? COLORS[0],
            }}
            onSubmit={submit}
            onCancel={() => setEditing(null)}
            busy={updateCategory.isPending}
            extraActions={
              <>
                <button type="button" className="settings-btn" onClick={() => archive(editing)}>
                  {editing.archived ? 'Restore' : 'Archive'}
                </button>
                <button
                  type="button"
                  className="settings-btn danger"
                  onClick={() => {
                    setDeleting(editing)
                    setEditing(null)
                  }}
                >
                  Delete
                </button>
              </>
            }
          />
        )}
        {editing === 'new' && (
          <CategoryForm
            onSubmit={submit}
            onCancel={() => setEditing(null)}
            busy={createCategory.isPending}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          removeCategory.mutate(deleting.id)
          setDeleting(null)
        }}
        title="Delete category?"
        message={`Delete "${deleting?.name}"? Transactions keep their history but lose this category.`}
        confirmLabel="Delete"
        danger
      />
    </SettingsCard>
  )
}
