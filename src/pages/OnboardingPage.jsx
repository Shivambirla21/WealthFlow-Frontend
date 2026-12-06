import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadSampleData } from '../data/sample/index.js'
import { queryClient } from '../api/queryClient.js'
import { useSettings } from '../hooks/useSettings.js'

/*
 * OnboardingPage — first-run gate (plan 5.5 stub; the full six-step
 * flow is task 6.2). Lets the user start fresh or load the sample
 * dataset, then marks onboardingDone and goes to the dashboard.
 */
export default function OnboardingPage() {
  const navigate = useNavigate()
  const { updateSettings } = useSettings()
  const [busy, setBusy] = useState(false)

  const finish = async (withSample) => {
    setBusy(true)
    try {
      if (withSample) {
        await loadSampleData({ replace: true })
        await queryClient.invalidateQueries()
      }
      updateSettings({ onboardingDone: true })
      navigate('/dashboard', { replace: true })
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="onboarding">
      <div className="onboarding-card">
        <h1>Welcome to WealthFlow</h1>
        <p>Track spending, grow wealth and reach your goals — all in one place.</p>
        <div className="onboarding-actions">
          <button
            type="button"
            className="btn primary"
            disabled={busy}
            onClick={() => finish(true)}
          >
            Explore with sample data
          </button>
          <button type="button" className="btn" disabled={busy} onClick={() => finish(false)}>
            Start fresh
          </button>
        </div>
      </div>
      <style>{`
        .onboarding {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background: var(--color-bg);
        }
        .onboarding-card {
          max-width: 440px;
          text-align: center;
          padding: 40px 32px;
          border: 1px solid var(--color-border);
          border-radius: 16px;
          background: var(--color-surface);
        }
        .onboarding-card h1 {
          margin: 0 0 8px;
          font-size: 26px;
        }
        .onboarding-card p {
          color: var(--color-text-muted);
          margin: 0 0 24px;
        }
        .onboarding-actions {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .btn {
          padding: 11px 16px;
          border: 1px solid var(--color-border);
          border-radius: 10px;
          background: var(--color-surface);
          color: var(--color-text);
          font: inherit;
          font-size: 14px;
          cursor: pointer;
        }
        .btn.primary {
          background: var(--color-primary);
          border-color: var(--color-primary);
          color: #fff;
          font-weight: 600;
        }
        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      `}</style>
    </main>
  )
}
