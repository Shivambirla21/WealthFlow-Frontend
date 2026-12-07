import { useMemo, useState } from 'react'
import PageContainer from '../components/layout/PageContainer.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import Modal from '../components/ui/Modal.jsx'
import MoneyInput from '../components/ui/MoneyInput.jsx'
import MoneyText from '../components/ui/MoneyText.jsx'
import DateInput from '../components/ui/DateInput.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import {
  useLiabilities,
  useCreateLiability,
  useUpdateLiability,
  useRemoveLiability,
} from '../hooks/queries/useLiabilities.js'
import { payoffInfo, creditUtilization, extraPaymentProjection } from '../domain/liabilities.js'
import { today } from '../utils/clock.js'
import { formatDate, daysBetween } from '../utils/date.js'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'
import { useToast } from '../hooks/useToast.js'

const KINDS = [
  { id: 'credit-card', label: 'Credit card' },
  { id: 'personal', label: 'Personal loan' },
  { id: 'home', label: 'Home loan' },
  { id: 'vehicle', label: 'Vehicle loan' },
  { id: 'other', label: 'Other' },
]
const kindLabel = (id) => KINDS.find((k) => k.id === id)?.label ?? id

const EMPTY = {
  name: '',
  kind: 'personal',
  originalAmount: null,
  balance: null,
  interestRate: 0,
  minPayment: null,
  dueDay: 5,
  creditLimit: null,
  startDate: today(),
}

function LiabilityForm({ initial, onSubmit, onCancel, busy }) {
  const [form, setForm] = useState(initial ?? EMPTY)
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit({
          name: form.name.trim(),
          kind: form.kind,
          originalAmount: form.originalAmount ?? 0,
          balance: form.balance ?? 0,
          interestRate: Number(form.interestRate) || 0,
          minPayment: form.minPayment ?? 0,
          dueDay: Number(form.dueDay) || 5,
          creditLimit: form.creditLimit ?? undefined,
          startDate: form.startDate,
        })
      }}
    >
      <div className="liab-form">
        <label className="liab-field">
          <span>Name</span>
          <input
            className="settings-input"
            value={form.name}
            onChange={(e) => set('name')(e.target.value)}
            required
          />
        </label>
        <label className="liab-field">
          <span>Kind</span>
          <select
            className="settings-select"
            value={form.kind}
            onChange={(e) => set('kind')(e.target.value)}
          >
            {KINDS.map((k) => (
              <option key={k.id} value={k.id}>
                {k.label}
              </option>
            ))}
          </select>
        </label>
        <label className="liab-field" htmlFor="liab-original">
          <span>Original amount</span>
          <MoneyInput
            id="liab-original"
            value={form.originalAmount}
            onChange={set('originalAmount')}
          />
        </label>
        <label className="liab-field" htmlFor="liab-balance">
          <span>Current balance</span>
          <MoneyInput id="liab-balance" value={form.balance} onChange={set('balance')} />
        </label>
        <label className="liab-field" htmlFor="liab-rate">
          <span>Interest rate (% per year)</span>
          <input
            id="liab-rate"
            className="settings-input"
            type="number"
            min="0"
            step="0.1"
            value={form.interestRate}
            onChange={(e) => set('interestRate')(e.target.value)}
          />
        </label>
        <label className="liab-field" htmlFor="liab-minpay">
          <span>Min payment / EMI</span>
          <MoneyInput id="liab-minpay" value={form.minPayment} onChange={set('minPayment')} />
        </label>
        <label className="liab-field">
          <span>Due day (1–31)</span>
          <input
            className="settings-input"
            type="number"
            min="1"
            max="31"
            value={form.dueDay}
            onChange={(e) => set('dueDay')(e.target.value)}
          />
        </label>
        <label className="liab-field" htmlFor="liab-limit">
          <span>Credit limit (cards)</span>
          <MoneyInput id="liab-limit" value={form.creditLimit} onChange={set('creditLimit')} />
        </label>
        <label className="liab-field" htmlFor="liab-start">
          <span>Start date</span>
          <DateInput
            id="liab-start"
            value={form.startDate}
            onChange={(e) => set('startDate')(e.target.value)}
          />
        </label>
      </div>
      <div className="liab-actions">
        <button type="button" className="settings-btn" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="settings-btn primary" disabled={busy || !form.name.trim()}>
          {initial ? 'Save changes' : 'Add liability'}
        </button>
      </div>
    </form>
  )
}

function dueStatus(liability) {
  const day = liability.dueDay
  const now = new Date()
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const dueThisMonth = Math.min(day, daysInMonth)
  const daysUntil = daysBetween(
    today(),
    `${today().slice(0, 8)}${String(dueThisMonth).padStart(2, '0')}`,
  )
  if (daysUntil < 0) return 'overdue'
  if (daysUntil <= 3) return 'due-soon'
  return 'ok'
}

export default function LiabilitiesPage() {
  useDocumentTitle('Liabilities')
  const { data: liabilities = [], isLoading, isError, refetch } = useLiabilities()
  const createLiability = useCreateLiability()
  const updateLiability = useUpdateLiability()
  const removeLiability = useRemoveLiability()
  const toast = useToast()

  const [modal, setModal] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [extra, setExtra] = useState(0) // paise per month

  const totalBalance = liabilities.reduce((s, l) => s + Math.max(0, l.balance), 0)
  const totalMonthly = liabilities.reduce((s, l) => s + (l.minPayment ?? 0), 0)

  const projection = useMemo(
    () =>
      extraPaymentProjection(
        liabilities.filter((l) => l.balance > 0),
        { extraPayment: extra, asOf: today() },
      ),
    [liabilities, extra],
  )

  const grouped = useMemo(() => {
    const map = new Map()
    for (const l of liabilities) {
      const list = map.get(l.kind) ?? []
      list.push(l)
      map.set(l.kind, list)
    }
    return [...map.entries()]
  }, [liabilities])

  const submit = (form) => {
    if (modal && modal !== 'new') {
      updateLiability.mutate({ id: modal.id, patch: form }, { onSuccess: () => setModal(null) })
    } else {
      createLiability.mutate(form, { onSuccess: () => setModal(null) })
    }
  }

  return (
    <PageContainer>
      <PageHeader
        title="Liabilities"
        subtitle="Loans and credit, and the road to debt-free"
        showSearch={false}
        showAddButton
        addButtonText="Add liability"
        onAddClick={() => setModal('new')}
      />

      <div className="liab-stats">
        <div className="liab-stat">
          <span>Total outstanding</span>
          <MoneyText value={totalBalance} className="liab-stat-value" />
        </div>
        <div className="liab-stat">
          <span>Monthly payments</span>
          <MoneyText value={totalMonthly} className="liab-stat-value" />
        </div>
        <div className="liab-stat">
          <span>Debt-free</span>
          <span className="liab-stat-value">
            {projection.debtFreeDate ? formatDate(projection.debtFreeDate) : '—'}
          </span>
        </div>
      </div>

      {isLoading && <p className="settings-hint">Loading liabilities…</p>}
      {isError && (
        <div className="liab-error">
          <p>Couldn't load liabilities.</p>
          <button type="button" className="settings-btn" onClick={() => refetch()}>
            Retry
          </button>
        </div>
      )}
      {!isLoading && !isError && liabilities.length === 0 && (
        <div className="liab-empty">
          <p>No liabilities — you're debt-free.</p>
          <button type="button" className="settings-btn primary" onClick={() => setModal('new')}>
            Add a loan or card
          </button>
        </div>
      )}

      {grouped.map(([kind, list]) => (
        <section key={kind} className="liab-section">
          <h2>{kindLabel(kind)}s</h2>
          <ul className="liab-list">
            {list.map((l) => {
              const info = payoffInfo(l, { asOf: today() })
              const repaidPct =
                l.originalAmount > 0
                  ? Math.round(((l.originalAmount - l.balance) / l.originalAmount) * 100)
                  : 0
              const util = creditUtilization(l)
              const status = dueStatus(l)
              const proj = projection.loans.find((p) => p.id === l.id)
              return (
                <li key={l.id}>
                  <div className="liab-main">
                    <span className="liab-name">
                      {l.name}
                      <em className={`liab-due status-${status}`}>
                        {status === 'overdue'
                          ? 'Payment overdue'
                          : status === 'due-soon'
                            ? 'Due soon'
                            : `Due day ${l.dueDay}`}
                      </em>
                    </span>
                    <span className="liab-meta">
                      {l.interestRate}% APR · min <MoneyText value={l.minPayment} />
                      {info.payoffDate && ` · payoff ${formatDate(info.payoffDate)}`}
                      {util !== null && ` · ${Math.round(util * 100)}% of limit used`}
                    </span>
                    {proj && (
                      <span className="liab-meta">
                        With extra: payoff {proj.payoffDate ? formatDate(proj.payoffDate) : '—'} ·
                        interest <MoneyText value={proj.totalInterest} />
                      </span>
                    )}
                  </div>
                  <div className="liab-nums">
                    <MoneyText value={l.balance} className="liab-balance" />
                    <span className="liab-repaid">{repaidPct}% repaid</span>
                  </div>
                  <span className="liab-actions">
                    <button
                      type="button"
                      className="settings-btn"
                      onClick={() => setModal(l)}
                      aria-label={`Edit ${l.name}`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="settings-btn danger"
                      onClick={() => setDeleting(l)}
                      aria-label={`Delete ${l.name}`}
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

      {liabilities.some((l) => l.balance > 0) && (
        <section className="liab-section">
          <h2>Debt-free projection</h2>
          <label className="liab-slider">
            <span>
              Extra monthly payment: <MoneyText value={extra} />{' '}
              <button type="button" className="settings-btn" onClick={() => setExtra(0)}>
                Reset
              </button>
            </span>
            <input
              type="range"
              min="0"
              max="5000000"
              step="50000"
              value={extra}
              onChange={(e) => setExtra(Number(e.target.value))}
              aria-label="Extra monthly payment"
            />
          </label>
          <p className="settings-hint">
            {projection.converged
              ? `Debt-free by ${formatDate(projection.debtFreeDate)} (${projection.monthsToDebtFree} months)`
              : 'Projection did not converge within the simulation window.'}
          </p>
        </section>
      )}

      <Modal
        isOpen={modal !== null}
        onClose={() => setModal(null)}
        title={modal && modal !== 'new' ? 'Edit liability' : 'Add liability'}
      >
        {modal && (
          <LiabilityForm
            key={modal === 'new' ? 'new' : modal.id}
            initial={
              modal === 'new'
                ? EMPTY
                : {
                    name: modal.name,
                    kind: modal.kind,
                    originalAmount: modal.originalAmount,
                    balance: modal.balance,
                    interestRate: modal.interestRate,
                    minPayment: modal.minPayment,
                    dueDay: modal.dueDay,
                    creditLimit: modal.creditLimit ?? null,
                    startDate: modal.startDate,
                  }
            }
            onSubmit={submit}
            onCancel={() => setModal(null)}
            busy={createLiability.isPending || updateLiability.isPending}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          removeLiability.mutate(deleting.id, {
            onSuccess: () => toast({ message: 'Liability deleted', type: 'success' }),
          })
          setDeleting(null)
        }}
        title="Delete liability?"
        message={`Delete "${deleting?.name}"? This can't be undone.`}
        confirmLabel="Delete"
        danger
      />

      <style>{`
        .liab-stats { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 18px; }
        .liab-stat { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; padding: 10px 16px; display: flex; flex-direction: column; gap: 2px; min-width: 150px; }
        .liab-stat span:first-child { font-size: 12px; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.04em; }
        .liab-stat-value { font-size: 18px; font-weight: 700; }
        .liab-section { margin-top: 20px; }
        .liab-section h2 { font-size: 15px; margin: 0 0 10px; }
        .liab-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
        .liab-list li { display: flex; align-items: center; gap: 14px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; padding: 10px 14px; flex-wrap: wrap; }
        .liab-main { flex: 1; min-width: 180px; display: flex; flex-direction: column; gap: 2px; }
        .liab-name { font-weight: 600; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .liab-due { font-style: normal; font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 2px 8px; border-radius: 999px; }
        .liab-due.status-ok { background: var(--color-surface-hover); color: var(--color-text-muted); }
        .liab-due.status-due-soon { background: #FFF4E0; color: var(--color-warning); }
        .liab-due.status-overdue { background: #FDECEC; color: var(--color-danger); }
        .liab-meta { font-size: 12px; color: var(--color-text-muted); }
        .liab-nums { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; }
        .liab-balance { font-weight: 700; font-size: 16px; }
        .liab-repaid { font-size: 12px; color: var(--color-success); font-weight: 600; }
        .liab-actions { display: flex; gap: 6px; }
        .liab-empty, .liab-error { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; padding: 24px 0; }
        .liab-empty p, .liab-error p { margin: 0; color: var(--color-text-muted); }
        .liab-form { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .liab-field { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600; }
        .liab-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px; }
        .liab-slider { display: flex; flex-direction: column; gap: 8px; font-size: 13px; font-weight: 600; }
        .liab-slider input[type='range'] { width: 100%; }
        @media (max-width: 640px) { .liab-form { grid-template-columns: 1fr; } }
      `}</style>
    </PageContainer>
  )
}
