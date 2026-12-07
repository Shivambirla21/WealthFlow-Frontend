import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadSampleData } from '../data/sample/index.js'
import { queryClient } from '../api/queryClient.js'
import { useSettings } from '../hooks/useSettings.js'
import { useCreateGoal } from '../hooks/queries/useGoals.js'
import { useCreateAccount } from '../hooks/queries/useAccounts.js'
import MoneyInput from '../components/ui/MoneyInput.jsx'
import DateInput from '../components/ui/DateInput.jsx'
import { today as todayISO } from '../utils/clock.js'
import { addMonths } from '../utils/date.js'

/*
 * OnboardingPage — six-step first-run wizard (plan 6.2).
 * welcome → goals → monthly income → accounts → preferences → done.
 * "Start with sample data" loads the seeded dataset instead.
 * Everything writes through the data layer; finishes by setting
 * settings.onboardingDone.
 */

const STEPS = ['Welcome', 'Goals', 'Income', 'Accounts', 'Preferences', 'Done']

const ACCOUNT_TYPES = [
  { value: 'bank', label: 'Bank account' },
  { value: 'cash', label: 'Cash' },
  { value: 'credit-card', label: 'Credit card' },
  { value: 'wallet', label: 'Wallet' },
  { value: 'investment', label: 'Investment' },
  { value: 'loan', label: 'Loan' },
]

const emptyGoal = () => ({
  name: '',
  targetAmount: null,
  targetDate: '',
  monthlyContribution: null,
})
const emptyAccount = () => ({ name: '', type: 'bank', openingBalance: null })

export default function OnboardingPage() {
  const navigate = useNavigate()
  const { preferences, updateSettings, hideBalances, density } = useSettings()
  const createGoal = useCreateGoal()
  const createAccount = useCreateAccount()

  const [step, setStep] = useState(0)
  const [busy, setBusy] = useState(false)
  const [goals, setGoals] = useState([emptyGoal()])
  const [accounts, setAccounts] = useState([emptyAccount()])
  const [income, setIncome] = useState(null)
  const [prefs, setPrefs] = useState({ hideBalances, density })
  const [created, setCreated] = useState({ goals: 0, accounts: 0 })

  const finish = async ({ sample = false } = {}) => {
    setBusy(true)
    try {
      if (sample) {
        await loadSampleData({ replace: true })
        await queryClient.invalidateQueries()
      }
      const nextPrefs = { ...preferences }
      if (income != null && income > 0) nextPrefs.monthlyIncome = income
      updateSettings({
        onboardingDone: true,
        preferences: nextPrefs,
        hideBalances: prefs.hideBalances,
        density: prefs.density,
      })
      navigate('/dashboard', { replace: true })
    } finally {
      setBusy(false)
    }
  }

  // Step 4 → 5: persist goals/accounts, then show the summary step.
  const saveEntries = async () => {
    setBusy(true)
    try {
      const goalInputs = goals.filter((g) => g.name.trim() && g.targetAmount > 0)
      for (const g of goalInputs) {
        await createGoal.mutateAsync({
          name: g.name.trim(),
          targetAmount: g.targetAmount,
          targetDate: g.targetDate || addMonths(todayISO(), 12),
          monthlyContribution: g.monthlyContribution ?? 0,
        })
      }
      const accountInputs = accounts.filter((a) => a.name.trim())
      for (const a of accountInputs) {
        await createAccount.mutateAsync({
          name: a.name.trim(),
          type: a.type,
          openingBalance: a.openingBalance ?? 0,
        })
      }
      setCreated({ goals: goalInputs.length, accounts: accountInputs.length })
      await queryClient.invalidateQueries()
      setStep(5)
    } finally {
      setBusy(false)
    }
  }

  const setGoal = (i, patch) =>
    setGoals((list) => list.map((g, idx) => (idx === i ? { ...g, ...patch } : g)))
  const setAccount = (i, patch) =>
    setAccounts((list) => list.map((a, idx) => (idx === i ? { ...a, ...patch } : a)))

  return (
    <main className="onboarding-wizard">
      <div className="wizard-card">
        <ol className="wizard-steps" aria-label="Onboarding progress">
          {STEPS.map((label, i) => (
            <li
              key={label}
              className={i === step ? 'current' : i < step ? 'done' : ''}
              aria-current={i === step ? 'step' : undefined}
            >
              {label}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <section>
            <h1>Welcome to WealthFlow</h1>
            <p>
              Track spending, grow wealth and reach your goals — all in one place. This quick setup
              takes a minute.
            </p>
            <div className="wizard-actions">
              <button
                type="button"
                className="settings-btn primary"
                disabled={busy}
                onClick={() => setStep(1)}
              >
                Set up manually
              </button>
              <button
                type="button"
                className="settings-btn"
                disabled={busy}
                onClick={() => finish({ sample: true })}
              >
                Start with sample data
              </button>
            </div>
          </section>
        )}

        {step === 1 && (
          <section>
            <h1>What are your goals?</h1>
            <p className="settings-hint">
              Add savings goals — emergency fund, vacation, a big purchase.
            </p>
            {goals.map((g, i) => (
              <div className="wizard-entry" key={i}>
                <input
                  type="text"
                  className="settings-input"
                  placeholder="Goal name (e.g. Emergency fund)"
                  aria-label={`Goal ${i + 1} name`}
                  value={g.name}
                  onChange={(e) => setGoal(i, { name: e.target.value })}
                />
                <MoneyInput
                  aria-label={`Goal ${i + 1} target amount`}
                  placeholder="Target amount"
                  value={g.targetAmount}
                  onChange={(paise) => setGoal(i, { targetAmount: paise })}
                />
                <DateInput
                  aria-label={`Goal ${i + 1} target date`}
                  value={g.targetDate}
                  onChange={(e) => setGoal(i, { targetDate: e.target.value })}
                />
                {goals.length > 1 && (
                  <button
                    type="button"
                    className="settings-btn danger"
                    onClick={() => setGoals((l) => l.filter((_, idx) => idx !== i))}
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              className="settings-btn"
              onClick={() => setGoals((l) => [...l, emptyGoal()])}
            >
              + Add another goal
            </button>
          </section>
        )}

        {step === 2 && (
          <section>
            <h1>What's your monthly income?</h1>
            <p className="settings-hint">
              Used for savings-rate insights. You can skip this and add it later.
            </p>
            <MoneyInput
              aria-label="Monthly income"
              placeholder="Monthly income after tax"
              value={income}
              onChange={setIncome}
            />
          </section>
        )}

        {step === 3 && (
          <section>
            <h1>Add your accounts</h1>
            <p className="settings-hint">
              Bank accounts, cash, cards — balances are calculated from transactions.
            </p>
            {accounts.map((a, i) => (
              <div className="wizard-entry" key={i}>
                <input
                  type="text"
                  className="settings-input"
                  placeholder="Account name (e.g. HDFC Savings)"
                  aria-label={`Account ${i + 1} name`}
                  value={a.name}
                  onChange={(e) => setAccount(i, { name: e.target.value })}
                />
                <select
                  className="settings-select"
                  aria-label={`Account ${i + 1} type`}
                  value={a.type}
                  onChange={(e) => setAccount(i, { type: e.target.value })}
                >
                  {ACCOUNT_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <MoneyInput
                  aria-label={`Account ${i + 1} opening balance`}
                  placeholder="Opening balance"
                  value={a.openingBalance}
                  onChange={(paise) => setAccount(i, { openingBalance: paise })}
                />
                {accounts.length > 1 && (
                  <button
                    type="button"
                    className="settings-btn danger"
                    onClick={() => setAccounts((l) => l.filter((_, idx) => idx !== i))}
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              className="settings-btn"
              onClick={() => setAccounts((l) => [...l, emptyAccount()])}
            >
              + Add another account
            </button>
          </section>
        )}

        {step === 4 && (
          <section>
            <h1>Dashboard preferences</h1>
            <div className="settings-row">
              <div>
                <b>Hide balances</b>
                <span className="settings-hint">Mask amounts until you choose to reveal</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={prefs.hideBalances}
                aria-label="Hide balances"
                className="settings-toggle"
                onClick={() => setPrefs((p) => ({ ...p, hideBalances: !p.hideBalances }))}
              />
            </div>
            <div className="settings-row">
              <div>
                <b>Density</b>
                <span className="settings-hint">How much space between elements</span>
              </div>
              <select
                className="settings-select"
                aria-label="Density"
                value={prefs.density}
                onChange={(e) => setPrefs((p) => ({ ...p, density: e.target.value }))}
              >
                <option value="comfortable">Comfortable</option>
                <option value="compact">Compact</option>
              </select>
            </div>
          </section>
        )}

        {step === 5 && (
          <section>
            <h1>You're all set!</h1>
            <p>
              {sampleSummary(created)}
              Your dashboard is ready — start by adding a transaction or explore the sample data
              later from Settings.
            </p>
          </section>
        )}

        <div className="wizard-nav">
          {step > 0 && step < 5 && (
            <button type="button" className="settings-btn" onClick={() => setStep(step - 1)}>
              Back
            </button>
          )}
          {step < 4 && (
            <button
              type="button"
              className="settings-btn primary"
              disabled={busy}
              onClick={() => setStep(step + 1)}
            >
              Continue
            </button>
          )}
          {step === 4 && (
            <button
              type="button"
              className="settings-btn primary"
              disabled={busy}
              onClick={saveEntries}
            >
              {busy ? 'Saving…' : 'Review & finish'}
            </button>
          )}
          {step === 5 && (
            <button
              type="button"
              className="settings-btn primary"
              disabled={busy}
              onClick={() => finish()}
            >
              Go to dashboard
            </button>
          )}
        </div>
      </div>

      <style>{`
        .onboarding-wizard {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 32px 16px;
          background: var(--color-bg);
        }
        .wizard-card {
          width: min(560px, 100%);
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: 16px;
          padding: 32px;
        }
        .wizard-card h1 {
          font-size: 24px;
          margin: 0 0 8px;
        }
        .wizard-card > section > p {
          color: var(--color-text-muted);
          margin: 0 0 20px;
        }
        .wizard-steps {
          list-style: none;
          display: flex;
          gap: 6px;
          margin: 0 0 24px;
          padding: 0;
        }
        .wizard-steps li {
          flex: 1;
          height: 4px;
          border-radius: 4px;
          background: var(--color-border);
        }
        .wizard-steps li.done {
          background: var(--color-primary);
        }
        .wizard-steps li.current {
          background: var(--color-primary);
          box-shadow: 0 0 0 3px var(--color-primary-muted);
        }
        .wizard-entry {
          display: grid;
          grid-template-columns: 1fr 140px 150px auto;
          gap: 8px;
          margin-bottom: 10px;
          align-items: center;
        }
        .wizard-actions {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .wizard-nav {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          margin-top: 24px;
        }
        @media (max-width: 560px) {
          .wizard-entry {
            grid-template-columns: 1fr;
          }
          .wizard-card {
            padding: 22px 16px;
          }
        }
      `}</style>
    </main>
  )
}

function sampleSummary({ goals, accounts }) {
  const parts = []
  if (goals) parts.push(`${goals} goal${goals === 1 ? '' : 's'}`)
  if (accounts) parts.push(`${accounts} account${accounts === 1 ? '' : 's'}`)
  return parts.length ? `Added ${parts.join(' and ')}. ` : 'No goals or accounts were added. '
}
