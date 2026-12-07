import { useMemo, useState } from 'react'
import PageContainer from '../components/layout/PageContainer.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import Modal from '../components/ui/Modal.jsx'
import MoneyInput from '../components/ui/MoneyInput.jsx'
import MoneyText from '../components/ui/MoneyText.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import {
  useHoldings,
  useCreateHolding,
  useUpdateHolding,
  useRemoveHolding,
} from '../hooks/queries/useHoldings.js'
import {
  holdingValue,
  holdingGain,
  holdingReturnPct,
  portfolioSummary,
  allocationByAssetClass,
} from '../domain/investments.js'
import { formatDate } from '../utils/date.js'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'
import { useToast } from '../hooks/useToast.js'

const CLASSES = [
  { id: 'equity', label: 'Equity' },
  { id: 'mutual-fund', label: 'Mutual fund' },
  { id: 'debt', label: 'Debt' },
  { id: 'gold', label: 'Gold' },
  { id: 'real-estate', label: 'Real estate' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'cash', label: 'Cash' },
]
const classLabel = (id) => CLASSES.find((c) => c.id === id)?.label ?? id

const EMPTY = { name: '', assetClass: 'equity', quantity: '', avgPrice: null, currentPrice: null }

function HoldingForm({ initial, onSubmit, onCancel, busy }) {
  const [form, setForm] = useState(initial ?? EMPTY)
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit({
          name: form.name.trim(),
          assetClass: form.assetClass,
          quantity: Number(form.quantity) || 0,
          avgPrice: form.avgPrice ?? 0,
          currentPrice: form.currentPrice ?? form.avgPrice ?? 0,
        })
      }}
    >
      <div className="hold-form">
        <label className="hold-field">
          <span>Name</span>
          <input
            className="settings-input"
            value={form.name}
            onChange={(e) => set('name')(e.target.value)}
            required
          />
        </label>
        <label className="hold-field">
          <span>Asset class</span>
          <select
            className="settings-select"
            value={form.assetClass}
            onChange={(e) => set('assetClass')(e.target.value)}
          >
            {CLASSES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label className="hold-field">
          <span>Quantity / units</span>
          <input
            className="settings-input"
            type="number"
            min="0"
            step="any"
            value={form.quantity}
            onChange={(e) => set('quantity')(e.target.value)}
          />
        </label>
        <label className="hold-field" htmlFor="hold-avg">
          <span>Avg buy price</span>
          <MoneyInput id="hold-avg" value={form.avgPrice} onChange={set('avgPrice')} />
        </label>
        <label className="hold-field" htmlFor="hold-current">
          <span>Current price</span>
          <MoneyInput id="hold-current" value={form.currentPrice} onChange={set('currentPrice')} />
        </label>
      </div>
      <div className="hold-actions">
        <button type="button" className="settings-btn" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="submit"
          className="settings-btn primary"
          disabled={busy || !form.name.trim() || !(Number(form.quantity) > 0)}
        >
          {initial ? 'Save changes' : 'Add holding'}
        </button>
      </div>
    </form>
  )
}

const SORTS = [
  { id: 'name', label: 'Name' },
  { id: 'value', label: 'Value' },
  { id: 'gain', label: 'Gain' },
  { id: 'return', label: 'Return %' },
]

export default function InvestmentsPage() {
  useDocumentTitle('Investments')
  const { data: holdings = [], isLoading, isError, refetch } = useHoldings()
  const createHolding = useCreateHolding()
  const updateHolding = useUpdateHolding()
  const removeHolding = useRemoveHolding()
  const toast = useToast()

  const [modal, setModal] = useState(null) // null | 'new' | 'price' | holding
  const [priceHolding, setPriceHolding] = useState(null)
  const [newPrice, setNewPrice] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [classFilter, setClassFilter] = useState('all')
  const [sort, setSort] = useState({ id: 'value', dir: -1 })

  const summary = useMemo(() => portfolioSummary(holdings), [holdings])
  const allocation = useMemo(() => allocationByAssetClass(holdings), [holdings])

  const rows = useMemo(() => {
    let list = holdings.filter((h) => classFilter === 'all' || h.assetClass === classFilter)
    const val = (h) =>
      sort.id === 'name'
        ? h.name
        : sort.id === 'gain'
          ? holdingGain(h)
          : sort.id === 'return'
            ? (holdingReturnPct(h) ?? -Infinity)
            : holdingValue(h)
    list = [...list].sort((a, b) => {
      const av = val(a)
      const bv = val(b)
      const cmp = typeof av === 'string' ? av.localeCompare(bv) : av - bv
      return cmp * sort.dir
    })
    return list
  }, [holdings, classFilter, sort])

  const toggleSort = (id) =>
    setSort((s) => (s.id === id ? { id, dir: -s.dir } : { id, dir: id === 'name' ? 1 : -1 }))

  const submit = (form) => {
    if (modal === 'new') {
      createHolding.mutate(
        { ...form, priceUpdatedAt: new Date().toISOString() },
        { onSuccess: () => setModal(null) },
      )
    } else {
      updateHolding.mutate({ id: modal.id, patch: form }, { onSuccess: () => setModal(null) })
    }
  }

  const submitPrice = () => {
    if (!priceHolding || newPrice == null) return
    updateHolding.mutate(
      {
        id: priceHolding.id,
        patch: { currentPrice: newPrice, priceUpdatedAt: new Date().toISOString() },
      },
      {
        onSuccess: () => {
          setPriceHolding(null)
          toast({ message: 'Price updated', type: 'success' })
        },
      },
    )
  }

  const maxAlloc = Math.max(1, ...allocation.map((a) => a.value))

  return (
    <PageContainer>
      <PageHeader
        title="Investments"
        subtitle="Manual holdings — update prices as markets move"
        showSearch={false}
        showAddButton
        addButtonText="Add holding"
        onAddClick={() => setModal('new')}
      />

      <div className="inv-stats">
        <div className="inv-stat">
          <span>Current value</span>
          <MoneyText value={summary.totalValue} className="inv-stat-value" />
        </div>
        <div className="inv-stat">
          <span>Invested</span>
          <MoneyText value={summary.totalInvested} className="inv-stat-value" />
        </div>
        <div className="inv-stat">
          <span>Gain</span>
          <MoneyText value={summary.totalGain} className="inv-stat-value" signed />
        </div>
        <div className="inv-stat">
          <span>Return</span>
          <span className={`inv-stat-value ${summary.returnPct >= 0 ? 'pos' : 'neg'}`}>
            {summary.totalReturnPct != null ? `${summary.totalReturnPct.toFixed(1)}%` : '—'}
          </span>
        </div>
      </div>

      {allocation.length > 0 && (
        <section className="inv-section">
          <h2>Allocation</h2>
          <ul className="inv-alloc">
            {allocation.map((a) => (
              <li key={a.assetClass}>
                <span className="inv-alloc-name">{classLabel(a.assetClass)}</span>
                <span className="inv-alloc-bar">
                  <span
                    className="inv-alloc-fill"
                    style={{ width: `${(a.value / maxAlloc) * 100}%` }}
                  />
                </span>
                <MoneyText value={a.value} />
                <em>{Math.round(a.percent * 100)}%</em>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="inv-toolbar">
        <select
          className="settings-select"
          aria-label="Filter by asset class"
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
        >
          <option value="all">All classes</option>
          {CLASSES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {isLoading && <p className="settings-hint">Loading holdings…</p>}
      {isError && (
        <div className="inv-error">
          <p>Couldn't load holdings.</p>
          <button type="button" className="settings-btn" onClick={() => refetch()}>
            Retry
          </button>
        </div>
      )}
      {!isLoading && !isError && holdings.length === 0 && (
        <div className="inv-empty">
          <p>No holdings yet.</p>
          <button type="button" className="settings-btn primary" onClick={() => setModal('new')}>
            Add your first holding
          </button>
        </div>
      )}

      {rows.length > 0 && (
        <div className="inv-table-wrap">
          <table className="inv-table">
            <thead>
              <tr>
                {SORTS.map((s) => (
                  <th key={s.id}>
                    <button
                      type="button"
                      className="inv-sort"
                      onClick={() => toggleSort(s.id)}
                      aria-label={`Sort by ${s.label}`}
                    >
                      {s.label}
                      {sort.id === s.id ? (sort.dir === 1 ? ' ↑' : ' ↓') : ''}
                    </button>
                  </th>
                ))}
                <th>Qty</th>
                <th>Avg price</th>
                <th>Current price</th>
                <th>Updated</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {rows.map((h) => {
                const ret = holdingReturnPct(h)
                return (
                  <tr key={h.id}>
                    <td>
                      <span className="inv-name">{h.name}</span>
                      <em className="inv-class">{classLabel(h.assetClass)}</em>
                    </td>
                    <td>
                      <MoneyText value={holdingValue(h)} className="inv-value" />
                    </td>
                    <td>
                      <MoneyText value={holdingGain(h)} signed />
                      {ret != null && (
                        <em className={`inv-ret ${ret >= 0 ? 'pos' : 'neg'}`}>
                          {(ret * 100).toFixed(1)}%
                        </em>
                      )}
                    </td>
                    <td>{h.quantity}</td>
                    <td>
                      <MoneyText value={h.avgPrice} />
                    </td>
                    <td>
                      <MoneyText value={h.currentPrice} />
                    </td>
                    <td className="inv-updated">
                      {h.priceUpdatedAt ? formatDate(h.priceUpdatedAt.slice(0, 10)) : '—'}
                    </td>
                    <td className="inv-actions">
                      <button
                        type="button"
                        className="settings-btn"
                        onClick={() => {
                          setPriceHolding(h)
                          setNewPrice(h.currentPrice)
                        }}
                      >
                        Price
                      </button>
                      <button
                        type="button"
                        className="settings-btn"
                        onClick={() => setModal(h)}
                        aria-label={`Edit ${h.name}`}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="settings-btn danger"
                        onClick={() => setDeleting(h)}
                        aria-label={`Delete ${h.name}`}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={modal !== null}
        onClose={() => setModal(null)}
        title={modal && modal !== 'new' ? 'Edit holding' : 'Add holding'}
      >
        {modal && (
          <HoldingForm
            key={modal === 'new' ? 'new' : modal.id}
            initial={
              modal === 'new'
                ? EMPTY
                : {
                    name: modal.name,
                    assetClass: modal.assetClass,
                    quantity: modal.quantity,
                    avgPrice: modal.avgPrice,
                    currentPrice: modal.currentPrice,
                  }
            }
            onSubmit={submit}
            onCancel={() => setModal(null)}
            busy={createHolding.isPending || updateHolding.isPending}
          />
        )}
      </Modal>

      <Modal
        isOpen={priceHolding !== null}
        onClose={() => setPriceHolding(null)}
        title={`Update price — ${priceHolding?.name ?? ''}`}
      >
        <div className="hold-price-form">
          <label className="hold-field" htmlFor="hold-new-price">
            <span>New price</span>
            <MoneyInput id="hold-new-price" value={newPrice} onChange={setNewPrice} />
          </label>
          <p className="settings-hint">Price updates are manual — no market feed in Phase 1.</p>
          <div className="hold-actions">
            <button type="button" className="settings-btn" onClick={() => setPriceHolding(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="settings-btn primary"
              disabled={newPrice == null || updateHolding.isPending}
              onClick={submitPrice}
            >
              Save price
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          removeHolding.mutate(deleting.id, {
            onSuccess: () => toast({ message: 'Holding deleted', type: 'success' }),
          })
          setDeleting(null)
        }}
        title="Delete holding?"
        message={`Delete "${deleting?.name}"? This can't be undone.`}
        confirmLabel="Delete"
        danger
      />

      <style>{`
        .inv-stats { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 18px; }
        .inv-stat { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; padding: 10px 16px; display: flex; flex-direction: column; gap: 2px; min-width: 130px; }
        .inv-stat span:first-child { font-size: 12px; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.04em; }
        .inv-stat-value { font-size: 18px; font-weight: 700; }
        .inv-stat-value.pos { color: var(--color-success); }
        .inv-stat-value.neg { color: var(--color-danger); }
        .inv-section { margin-top: 20px; }
        .inv-section h2 { font-size: 15px; margin: 0 0 10px; }
        .inv-alloc { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
        .inv-alloc li { display: grid; grid-template-columns: 130px 1fr auto auto; align-items: center; gap: 10px; font-size: 13px; }
        .inv-alloc-name { font-weight: 600; }
        .inv-alloc-bar { height: 10px; background: var(--color-surface-hover); border-radius: 999px; overflow: hidden; }
        .inv-alloc-fill { display: block; height: 100%; background: var(--color-primary); }
        .inv-alloc em { color: var(--color-text-muted); font-style: normal; min-width: 40px; text-align: right; }
        .inv-toolbar { margin: 16px 0 12px; max-width: 240px; }
        .inv-table-wrap { overflow-x: auto; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; }
        .inv-table { width: 100%; border-collapse: collapse; font-size: 13px; }
        .inv-table th, .inv-table td { padding: 10px 12px; text-align: left; border-bottom: 1px solid var(--color-border); white-space: nowrap; }
        .inv-table th { color: var(--color-text-muted); font-size: 12px; text-transform: uppercase; letter-spacing: 0.04em; }
        .inv-sort { background: none; border: none; font: inherit; color: inherit; cursor: pointer; padding: 0; text-transform: inherit; letter-spacing: inherit; }
        .inv-name { display: block; font-weight: 600; }
        .inv-class { font-style: normal; font-size: 11px; color: var(--color-text-muted); }
        .inv-value { font-weight: 700; }
        .inv-ret { font-style: normal; font-size: 12px; margin-left: 6px; }
        .inv-ret.pos { color: var(--color-success); } .inv-ret.neg { color: var(--color-danger); }
        .inv-updated { color: var(--color-text-muted); font-size: 12px; }
        .inv-actions { display: flex; gap: 6px; }
        .inv-empty, .inv-error { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; padding: 24px 0; }
        .inv-empty p, .inv-error p { margin: 0; color: var(--color-text-muted); }
        .hold-form { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .hold-field { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600; }
        .hold-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px; }
        .hold-price-form .hold-field { margin-bottom: 12px; }
        @media (max-width: 640px) { .hold-form { grid-template-columns: 1fr; } }
      `}</style>
    </PageContainer>
  )
}
