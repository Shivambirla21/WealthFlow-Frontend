import { useMemo, useState } from 'react'
import PageContainer from '../components/layout/PageContainer.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import Modal from '../components/ui/Modal.jsx'
import MoneyInput from '../components/ui/MoneyInput.jsx'
import MoneyText from '../components/ui/MoneyText.jsx'
import DateInput from '../components/ui/DateInput.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import {
  useAssets,
  useCreateAsset,
  useUpdateAsset,
  useRemoveAsset,
} from '../hooks/queries/useAssets.js'
import { today } from '../utils/clock.js'
import { formatDate } from '../utils/date.js'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'
import { useToast } from '../hooks/useToast.js'

const CATEGORIES = [
  { id: 'cash', label: 'Cash' },
  { id: 'bank', label: 'Bank accounts' },
  { id: 'investment', label: 'Investments' },
  { id: 'property', label: 'Property' },
  { id: 'vehicle', label: 'Vehicles' },
  { id: 'other', label: 'Other' },
]

const catLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label ?? id

const EMPTY = {
  name: '',
  category: 'other',
  currentValue: null,
  purchaseValue: null,
  purchaseDate: today(),
  notes: '',
}

function AssetForm({ initial, onSubmit, onCancel, busy }) {
  const [form, setForm] = useState(initial ?? EMPTY)
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit({
          name: form.name.trim(),
          category: form.category,
          currentValue: form.currentValue ?? 0,
          purchaseValue: form.purchaseValue ?? 0,
          purchaseDate: form.purchaseDate,
          notes: form.notes.trim() || undefined,
        })
      }}
    >
      <div className="asset-form">
        <label className="asset-field">
          <span>Name</span>
          <input
            className="settings-input"
            value={form.name}
            onChange={(e) => set('name')(e.target.value)}
            required
          />
        </label>
        <label className="asset-field">
          <span>Category</span>
          <select
            className="settings-select"
            value={form.category}
            onChange={(e) => set('category')(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label className="asset-field" htmlFor="asset-current">
          <span>Current value</span>
          <MoneyInput id="asset-current" value={form.currentValue} onChange={set('currentValue')} />
        </label>
        <label className="asset-field" htmlFor="asset-purchase">
          <span>Purchase value</span>
          <MoneyInput
            id="asset-purchase"
            value={form.purchaseValue}
            onChange={set('purchaseValue')}
          />
        </label>
        <label className="asset-field" htmlFor="asset-pdate">
          <span>Purchase date</span>
          <DateInput
            id="asset-pdate"
            value={form.purchaseDate}
            onChange={(e) => set('purchaseDate')(e.target.value)}
          />
        </label>
        <label className="asset-field">
          <span>Notes</span>
          <input
            className="settings-input"
            value={form.notes}
            onChange={(e) => set('notes')(e.target.value)}
          />
        </label>
      </div>
      <div className="asset-actions">
        <button type="button" className="settings-btn" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="settings-btn primary" disabled={busy || !form.name.trim()}>
          {initial ? 'Save changes' : 'Add asset'}
        </button>
      </div>
    </form>
  )
}

export default function AssetsPage() {
  useDocumentTitle('Assets')
  const { data: assets = [], isLoading, isError, refetch } = useAssets()
  const createAsset = useCreateAsset()
  const updateAsset = useUpdateAsset()
  const removeAsset = useRemoveAsset()
  const toast = useToast()

  const [modal, setModal] = useState(null) // null | 'new' | 'value' | asset
  const [valueAsset, setValueAsset] = useState(null)
  const [newValue, setNewValue] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const total = useMemo(() => assets.reduce((s, a) => s + (a.currentValue ?? 0), 0), [assets])
  const allocation = useMemo(() => {
    const map = new Map()
    for (const a of assets) {
      map.set(a.category, (map.get(a.category) ?? 0) + (a.currentValue ?? 0))
    }
    return [...map.entries()]
      .map(([category, value]) => ({ category, value, pct: total > 0 ? value / total : 0 }))
      .sort((a, b) => b.value - a.value)
  }, [assets, total])

  const submit = (form) => {
    if (modal === 'new') {
      createAsset.mutate(
        {
          ...form,
          valuations: form.currentValue ? [{ date: today(), value: form.currentValue }] : [],
        },
        { onSuccess: () => setModal(null) },
      )
    } else {
      updateAsset.mutate({ id: modal.id, patch: form }, { onSuccess: () => setModal(null) })
    }
  }

  const submitValue = () => {
    if (!valueAsset || newValue == null) return
    const valuations = [...(valueAsset.valuations ?? []), { date: today(), value: newValue }]
    updateAsset.mutate(
      { id: valueAsset.id, patch: { currentValue: newValue, valuations } },
      {
        onSuccess: () => {
          setValueAsset(null)
          setNewValue(null)
          toast({ message: 'Valuation updated', type: 'success' })
        },
      },
    )
  }

  const grouped = useMemo(() => {
    const map = new Map()
    for (const a of assets) {
      const list = map.get(a.category) ?? []
      list.push(a)
      map.set(a.category, list)
    }
    return [...map.entries()]
  }, [assets])

  return (
    <PageContainer>
      <PageHeader
        title="Assets"
        subtitle="What you own, at today's value"
        showSearch={false}
        showAddButton
        addButtonText="Add asset"
        onAddClick={() => setModal('new')}
      />

      <div className="asset-stats">
        <div className="asset-stat">
          <span>Total value</span>
          <MoneyText value={total} className="asset-stat-value" />
        </div>
        <div className="asset-stat">
          <span>Assets</span>
          <span className="asset-stat-value">{assets.length}</span>
        </div>
      </div>

      {allocation.length > 0 && (
        <section className="asset-section">
          <h2>Allocation</h2>
          <div className="asset-alloc-bar" role="img" aria-label="Asset allocation by category">
            {allocation.map((a) => (
              <div
                key={a.category}
                className={`asset-alloc-seg cat-${a.category}`}
                style={{ width: `${a.pct * 100}%` }}
                title={`${catLabel(a.category)} ${Math.round(a.pct * 100)}%`}
              />
            ))}
          </div>
          <ul className="asset-legend">
            {allocation.map((a) => (
              <li key={a.category}>
                <span className={`asset-dot cat-${a.category}`} />
                {catLabel(a.category)}
                <MoneyText value={a.value} />
                <em>{Math.round(a.pct * 100)}%</em>
              </li>
            ))}
          </ul>
        </section>
      )}

      {isLoading && <p className="settings-hint">Loading assets…</p>}
      {isError && (
        <div className="asset-error">
          <p>Couldn't load assets.</p>
          <button type="button" className="settings-btn" onClick={() => refetch()}>
            Retry
          </button>
        </div>
      )}
      {!isLoading && !isError && assets.length === 0 && (
        <div className="asset-empty">
          <p>No assets yet.</p>
          <button type="button" className="settings-btn primary" onClick={() => setModal('new')}>
            Add your first asset
          </button>
        </div>
      )}

      {grouped.map(([category, list]) => (
        <section key={category} className="asset-section">
          <h2>{catLabel(category)}</h2>
          <ul className="asset-list">
            {list.map((a) => {
              const gain = (a.currentValue ?? 0) - (a.purchaseValue ?? 0)
              const gainPct =
                a.purchaseValue > 0 ? Math.round((gain / a.purchaseValue) * 100) : null
              const lastValuation = a.valuations?.[a.valuations.length - 1]
              return (
                <li key={a.id}>
                  <div className="asset-main">
                    <span className="asset-name">{a.name}</span>
                    <span className="asset-meta">
                      Bought {formatDate(a.purchaseDate)}
                      {lastValuation && lastValuation.date !== today()
                        ? ` · valued ${formatDate(lastValuation.date)}`
                        : ''}
                    </span>
                  </div>
                  <div className="asset-nums">
                    <MoneyText value={a.currentValue} className="asset-value" />
                    {gainPct !== null && (
                      <em className={gain >= 0 ? 'gain pos' : 'gain neg'}>
                        {gain >= 0 ? '+' : ''}
                        {gainPct}%
                      </em>
                    )}
                  </div>
                  <span className="asset-actions">
                    <button
                      type="button"
                      className="settings-btn"
                      onClick={() => {
                        setValueAsset(a)
                        setNewValue(a.currentValue)
                      }}
                    >
                      Update value
                    </button>
                    <button
                      type="button"
                      className="settings-btn"
                      onClick={() => setModal(a)}
                      aria-label={`Edit ${a.name}`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="settings-btn danger"
                      onClick={() => setDeleting(a)}
                      aria-label={`Delete ${a.name}`}
                    >
                      Delete
                    </button>
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      <Modal
        isOpen={modal !== null && modal !== 'new' && modal.id}
        onClose={() => setModal(null)}
        title="Edit asset"
      >
        {modal && modal.id && (
          <AssetForm
            key={modal.id}
            initial={{
              name: modal.name,
              category: modal.category,
              currentValue: modal.currentValue,
              purchaseValue: modal.purchaseValue,
              purchaseDate: modal.purchaseDate,
              notes: modal.notes ?? '',
            }}
            onSubmit={submit}
            onCancel={() => setModal(null)}
            busy={updateAsset.isPending}
          />
        )}
      </Modal>

      <Modal isOpen={modal === 'new'} onClose={() => setModal(null)} title="Add asset">
        <AssetForm
          key="new"
          onSubmit={submit}
          onCancel={() => setModal(null)}
          busy={createAsset.isPending}
        />
      </Modal>

      <Modal
        isOpen={valueAsset !== null}
        onClose={() => setValueAsset(null)}
        title={`Update value — ${valueAsset?.name ?? ''}`}
      >
        <div className="asset-value-form">
          <label className="asset-field" htmlFor="asset-new-value">
            <span>New value ({today()})</span>
            <MoneyInput id="asset-new-value" value={newValue} onChange={setNewValue} />
          </label>
          <div className="asset-actions">
            <button type="button" className="settings-btn" onClick={() => setValueAsset(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="settings-btn primary"
              disabled={newValue == null || updateAsset.isPending}
              onClick={submitValue}
            >
              Save valuation
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          removeAsset.mutate(deleting.id, {
            onSuccess: () => toast({ message: 'Asset deleted', type: 'success' }),
          })
          setDeleting(null)
        }}
        title="Delete asset?"
        message={`Delete "${deleting?.name}"? This can't be undone.`}
        confirmLabel="Delete"
        danger
      />

      <style>{`
        .asset-stats { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 18px; }
        .asset-stat { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; padding: 10px 16px; display: flex; flex-direction: column; gap: 2px; min-width: 140px; }
        .asset-stat span:first-child { font-size: 12px; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.04em; }
        .asset-stat-value { font-size: 18px; font-weight: 700; }
        .asset-section { margin-top: 20px; }
        .asset-section h2 { font-size: 15px; margin: 0 0 10px; }
        .asset-alloc-bar { display: flex; height: 14px; border-radius: 999px; overflow: hidden; background: var(--color-surface-hover); }
        .asset-alloc-seg { height: 100%; }
        .cat-cash { background: #14B8A6; } .cat-bank { background: #635BFF; } .cat-investment { background: #A78BFA; }
        .cat-property { background: #60A5FA; } .cat-vehicle { background: #F59E0B; } .cat-other { background: #9CA3AF; }
        .asset-legend { list-style: none; margin: 10px 0 0; padding: 0; display: flex; flex-direction: column; gap: 6px; font-size: 13px; }
        .asset-legend li { display: flex; align-items: center; gap: 8px; }
        .asset-legend em { margin-left: auto; color: var(--color-text-muted); font-style: normal; }
        .asset-dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
        .asset-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
        .asset-list li { display: flex; align-items: center; gap: 14px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; padding: 10px 14px; flex-wrap: wrap; }
        .asset-main { flex: 1; min-width: 160px; display: flex; flex-direction: column; }
        .asset-name { font-weight: 600; }
        .asset-meta { font-size: 12px; color: var(--color-text-muted); }
        .asset-nums { display: flex; align-items: baseline; gap: 8px; }
        .asset-value { font-weight: 700; }
        .gain { font-style: normal; font-size: 12px; font-weight: 700; }
        .gain.pos { color: var(--color-success); } .gain.neg { color: var(--color-danger); }
        .asset-actions { display: flex; gap: 6px; flex-wrap: wrap; }
        .asset-empty, .asset-error { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; padding: 24px 0; }
        .asset-empty p, .asset-error p { margin: 0; color: var(--color-text-muted); }
        .asset-form { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .asset-field { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600; }
        .asset-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px; }
        @media (max-width: 640px) { .asset-form { grid-template-columns: 1fr; } }
      `}</style>
    </PageContainer>
  )
}
