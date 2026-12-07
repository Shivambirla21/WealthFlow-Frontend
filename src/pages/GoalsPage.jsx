import { useMemo, useState } from 'react'
import PageContainer from '../components/layout/PageContainer.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import Modal from '../components/ui/Modal.jsx'
import Drawer from '../components/ui/Drawer.jsx'
import MoneyInput from '../components/ui/MoneyInput.jsx'
import MoneyText from '../components/ui/MoneyText.jsx'
import DateInput from '../components/ui/DateInput.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import {
  useGoals,
  useCreateGoal,
  useUpdateGoal,
  useRemoveGoal,
  useContributions,
  useCreateContribution,
} from '../hooks/queries/useGoals.js'
import { evaluateGoal, evaluateGoals } from '../domain/goals.js'
import { today } from '../utils/clock.js'
import { formatDate, addMonths } from '../utils/date.js'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'
import { useToast } from '../hooks/useToast.js'

const EMPTY = {
  name: '',
  targetAmount: null,
  targetDate: addMonths(today(), 12),
  monthlyContribution: null,
}

function GoalForm({ initial, onSubmit, onCancel, busy }) {
  const [form, setForm] = useState(initial ?? EMPTY)
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit({
          name: form.name.trim(),
          targetAmount: form.targetAmount,
          targetDate: form.targetDate,
          monthlyContribution: form.monthlyContribution ?? 0,
        })
      }}
    >
      <div className="goal-form">
        <label className="goal-field">
          <span>Name</span>
          <input
            className="settings-input"
            value={form.name}
            onChange={(e) => set('name')(e.target.value)}
            required
          />
        </label>
        <label className="goal-field" htmlFor="goal-target">
          <span>Target amount</span>
          <MoneyInput id="goal-target" value={form.targetAmount} onChange={set('targetAmount')} />
        </label>
        <label className="goal-field" htmlFor="goal-date">
          <span>Target date</span>
          <DateInput
            id="goal-date"
            value={form.targetDate}
            onChange={(e) => set('targetDate')(e.target.value)}
          />
        </label>
        <label className="goal-field" htmlFor="goal-monthly">
          <span>Monthly contribution</span>
          <MoneyInput
            id="goal-monthly"
            value={form.monthlyContribution}
            onChange={set('monthlyContribution')}
          />
        </label>
      </div>
      <div className="goal-actions">
        <button type="button" className="settings-btn" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="submit"
          className="settings-btn primary"
          disabled={busy || !form.name.trim() || !form.targetAmount}
        >
          {initial ? 'Save changes' : 'Create goal'}
        </button>
      </div>
    </form>
  )
}

const STATUS_LABEL = { ahead: 'Ahead', 'on-track': 'On track', behind: 'Behind' }

function GoalDetails({ goal, evaluation, contributions, onContribute, onClose }) {
  const [amount, setAmount] = useState(null)
  const pct = Math.round((evaluation.percent ?? 0) * 100)
  return (
    <Drawer isOpen onClose={onClose} title={goal.name}>
      <div className="goal-detail">
        <div
          className="goal-ring"
          style={{
            background: `conic-gradient(var(--color-primary) ${pct * 3.6}deg, var(--color-surface-hover) 0)`,
          }}
          role="img"
          aria-label={`${pct}% saved`}
        >
          <div className="goal-ring-inner">
            <strong>{pct}%</strong>
            <span>
              <MoneyText value={evaluation.saved} /> / <MoneyText value={evaluation.target} />
            </span>
          </div>
        </div>
        <dl className="goal-facts">
          <div>
            <dt>Remaining</dt>
            <dd>
              <MoneyText value={evaluation.remaining} />
            </dd>
          </div>
          <div>
            <dt>Target date</dt>
            <dd>{formatDate(goal.targetDate)}</dd>
          </div>
          <div>
            <dt>Months left</dt>
            <dd>{evaluation.monthsRemaining ?? '—'}</dd>
          </div>
          <div>
            <dt>Needed per month</dt>
            <dd>
              {evaluation.monthlyNeeded != null ? (
                <MoneyText value={evaluation.monthlyNeeded} />
              ) : (
                '—'
              )}
            </dd>
          </div>
          <div>
            <dt>Projected completion</dt>
            <dd>
              {evaluation.projectedCompletion ? formatDate(evaluation.projectedCompletion) : '—'}
            </dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <span className={`goal-status status-${evaluation.status}`}>
                {STATUS_LABEL[evaluation.status]}
              </span>
            </dd>
          </div>
        </dl>

        <h3>Contribute</h3>
        <div className="goal-contribute">
          <MoneyInput aria-label="Contribution amount" value={amount} onChange={setAmount} />
          <button
            type="button"
            className="settings-btn primary"
            disabled={!amount || amount <= 0}
            onClick={() => {
              onContribute(amount)
              setAmount(null)
            }}
          >
            Add contribution
          </button>
        </div>

        <h3>History</h3>
        {contributions.length === 0 && <p className="settings-hint">No contributions yet.</p>}
        <ul className="goal-history">
          {contributions.map((c) => (
            <li key={c.id}>
              <span>{formatDate(c.date)}</span>
              <MoneyText value={c.amount} />
              {c.note && <em>{c.note}</em>}
            </li>
          ))}
        </ul>

        <h3>Actual vs projected</h3>
        <div className="goal-compare">
          <div className="goal-compare-row">
            <span>Saved</span>
            <div className="goal-compare-bar">
              <div style={{ width: `${pct}%` }} />
            </div>
            <MoneyText value={evaluation.saved} />
          </div>
          <div className="goal-compare-row">
            <span>Target</span>
            <div className="goal-compare-bar target">
              <div style={{ width: '100%' }} />
            </div>
            <MoneyText value={evaluation.target} />
          </div>
        </div>
      </div>
      <style>{`
        .goal-detail { display: flex; flex-direction: column; gap: 14px; }
        .goal-ring { width: 140px; height: 140px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto; }
        .goal-ring-inner { width: 104px; height: 104px; border-radius: 50%; background: var(--color-surface); display: flex; flex-direction: column; align-items: center; justify-content: center; }
        .goal-ring-inner strong { font-size: 22px; }
        .goal-ring-inner span { font-size: 11px; color: var(--color-text-muted); }
        .goal-facts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 0; }
        .goal-facts div { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 10px; padding: 8px 10px; }
        .goal-facts dt { font-size: 11px; color: var(--color-text-muted); text-transform: uppercase; }
        .goal-facts dd { margin: 2px 0 0; font-weight: 600; font-size: 14px; }
        .goal-detail h3 { font-size: 14px; margin: 8px 0 6px; }
        .goal-contribute { display: flex; gap: 8px; align-items: center; }
        .goal-history { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
        .goal-history li { display: flex; gap: 10px; align-items: baseline; padding: 6px 0; border-top: 1px solid var(--color-border); font-size: 13px; }
        .goal-history em { color: var(--color-text-muted); font-style: normal; margin-left: auto; }
        .goal-compare { display: flex; flex-direction: column; gap: 8px; }
        .goal-compare-row { display: grid; grid-template-columns: 60px 1fr auto; align-items: center; gap: 10px; font-size: 13px; }
        .goal-compare-bar { height: 10px; background: var(--color-surface-hover); border-radius: 999px; overflow: hidden; }
        .goal-compare-bar div { height: 100%; background: var(--color-primary); border-radius: 999px; }
        .goal-compare-bar.target div { background: var(--color-border); }
        .goal-status { font-size: 12px; font-weight: 700; padding: 2px 10px; border-radius: 999px; }
        .goal-status.status-ahead { background: #E8F6EF; color: var(--color-success); }
        .goal-status.status-on-track { background: #FFF4E0; color: var(--color-warning); }
        .goal-status.status-behind { background: #FDECEC; color: var(--color-danger); }
      `}</style>
    </Drawer>
  )
}

export default function GoalsPage() {
  useDocumentTitle('Goals')
  const { data: goals = [], isLoading, isError, refetch } = useGoals()
  const { data: allContributions = [] } = useContributions()
  const createGoal = useCreateGoal()
  const updateGoal = useUpdateGoal()
  const removeGoal = useRemoveGoal()
  const createContribution = useCreateContribution()
  const toast = useToast()

  const [modal, setModal] = useState(null)
  const [viewing, setViewing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const asOf = today()
  const evaluated = useMemo(
    () => evaluateGoals(goals, allContributions, { asOf }),
    [goals, allContributions, asOf],
  )

  const submit = (form) => {
    if (modal && modal !== 'new') {
      updateGoal.mutate({ id: modal.id, patch: form }, { onSuccess: () => setModal(null) })
    } else {
      createGoal.mutate(form, { onSuccess: () => setModal(null) })
    }
  }

  const contribute = (goal, amount) => {
    createContribution.mutate(
      { goalId: goal.id, amount, date: asOf },
      { onSuccess: () => toast({ message: 'Contribution added', type: 'success' }) },
    )
  }

  const goalContributions = (goalId) =>
    allContributions.filter((c) => c.goalId === goalId).sort((a, b) => b.date.localeCompare(a.date))

  return (
    <PageContainer>
      <PageHeader
        title="Goals"
        subtitle="What you're saving for, and how close you are"
        showSearch={false}
        showAddButton
        addButtonText="New goal"
        onAddClick={() => setModal('new')}
      />

      {isLoading && <p className="settings-hint">Loading goals…</p>}
      {isError && (
        <div className="goal-error">
          <p>Couldn't load goals.</p>
          <button type="button" className="settings-btn" onClick={() => refetch()}>
            Retry
          </button>
        </div>
      )}
      {!isLoading && !isError && goals.length === 0 && (
        <div className="goal-empty">
          <p>No goals yet.</p>
          <button type="button" className="settings-btn primary" onClick={() => setModal('new')}>
            Create your first goal
          </button>
        </div>
      )}

      <ul className="goal-grid">
        {evaluated.map((ev) => (
          <li key={ev.goal.id} className="goal-card">
            <button type="button" className="goal-card-main" onClick={() => setViewing(ev.goal)}>
              <span className="goal-card-name">{ev.goal.name}</span>
              <span className="goal-card-amounts">
                <MoneyText value={ev.saved} /> / <MoneyText value={ev.target} />
              </span>
              <span className="goal-card-bar">
                <span
                  className={`goal-card-fill status-${ev.status}`}
                  style={{ width: `${Math.min(100, (ev.percent ?? 0) * 100)}%` }}
                />
              </span>
              <span className="goal-card-meta">
                {STATUS_LABEL[ev.status]} · {Math.round((ev.percent ?? 0) * 100)}%
                {ev.targetDate && ` · ${formatDate(ev.targetDate)}`}
              </span>
            </button>
            <span className="goal-card-actions">
              <button
                type="button"
                className="settings-btn"
                onClick={() => setModal(ev.goal)}
                aria-label={`Edit ${ev.goal.name}`}
              >
                Edit
              </button>
              <button
                type="button"
                className="settings-btn danger"
                onClick={() => setDeleting(ev.goal)}
                aria-label={`Delete ${ev.goal.name}`}
              >
                Delete
              </button>
            </span>
          </li>
        ))}
      </ul>

      <Modal
        isOpen={modal !== null}
        onClose={() => setModal(null)}
        title={modal && modal !== 'new' ? 'Edit goal' : 'New goal'}
      >
        {modal && (
          <GoalForm
            key={modal === 'new' ? 'new' : modal.id}
            initial={
              modal === 'new'
                ? EMPTY
                : {
                    name: modal.name,
                    targetAmount: modal.targetAmount,
                    targetDate: modal.targetDate,
                    monthlyContribution: modal.monthlyContribution,
                  }
            }
            onSubmit={submit}
            onCancel={() => setModal(null)}
            busy={createGoal.isPending || updateGoal.isPending}
          />
        )}
      </Modal>

      {viewing && (
        <GoalDetails
          goal={viewing}
          evaluation={evaluateGoal(viewing, allContributions, { asOf })}
          contributions={goalContributions(viewing.id)}
          onContribute={(amount) => contribute(viewing, amount)}
          onClose={() => setViewing(null)}
        />
      )}

      <ConfirmDialog
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          removeGoal.mutate(deleting.id, {
            onSuccess: () => toast({ message: 'Goal deleted', type: 'success' }),
          })
          setDeleting(null)
        }}
        title="Delete goal?"
        message={`Delete "${deleting?.name}"? Its contribution history is kept.`}
        confirmLabel="Delete"
        danger
      />

      <style>{`
        .goal-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px; }
        .goal-card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 14px; padding: 14px; display: flex; flex-direction: column; gap: 10px; }
        .goal-card-main { display: flex; flex-direction: column; gap: 8px; background: none; border: none; padding: 0; font: inherit; color: inherit; text-align: left; cursor: pointer; }
        .goal-card-name { font-weight: 700; font-size: 15px; }
        .goal-card-amounts { font-size: 13px; color: var(--color-text-muted); }
        .goal-card-bar { height: 8px; background: var(--color-surface-hover); border-radius: 999px; overflow: hidden; }
        .goal-card-fill { display: block; height: 100%; border-radius: 999px; background: var(--color-primary); }
        .goal-card-fill.status-ahead { background: var(--color-success); }
        .goal-card-fill.status-behind { background: var(--color-danger); }
        .goal-card-meta { font-size: 12px; color: var(--color-text-muted); }
        .goal-card-actions { display: flex; gap: 6px; }
        .goal-empty, .goal-error { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; padding: 24px 0; }
        .goal-empty p, .goal-error p { margin: 0; color: var(--color-text-muted); }
        .goal-form { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .goal-field { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600; }
        .goal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px; }
        @media (max-width: 640px) { .goal-form { grid-template-columns: 1fr; } }
      `}</style>
    </PageContainer>
  )
}
