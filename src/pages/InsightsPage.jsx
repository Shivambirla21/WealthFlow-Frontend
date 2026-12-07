import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import PageContainer from '../components/layout/PageContainer.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import { useTransactions } from '../hooks/queries/useTransactions.js'
import { useAccounts } from '../hooks/queries/useAccounts.js'
import { useAssets } from '../hooks/queries/useAssets.js'
import { useLiabilities } from '../hooks/queries/useLiabilities.js'
import { useHoldings } from '../hooks/queries/useHoldings.js'
import { useBudgets } from '../hooks/queries/useBudgets.js'
import { useRecurringItems } from '../hooks/queries/useRecurring.js'
import { useGoals, useContributions } from '../hooks/queries/useGoals.js'
import { useCategories } from '../hooks/queries/useCategories.js'
import { useInsights, useDismissInsight } from '../hooks/queries/useNotifications.js'
import { deriveInsights } from '../domain/insights.js'
import { financialHealth } from '../domain/health.js'
import { today } from '../utils/clock.js'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'
import { useToast } from '../hooks/useToast.js'

const SECTIONS = ['all', 'spending', 'savings', 'debt', 'goals', 'investments', 'general']
const SEVERITY_LABEL = { danger: 'Critical', warning: 'Warning', info: 'Info', success: 'Good' }

const DIMENSION_LABEL = {
  savings: 'Savings',
  spending: 'Spending discipline',
  debt: 'Debt health',
  emergencyFund: 'Emergency fund',
  investments: 'Investments',
  goals: 'Goals',
}

export default function InsightsPage() {
  useDocumentTitle('Insights')
  const { data: transactions = [] } = useTransactions()
  const { data: accounts = [] } = useAccounts()
  const { data: assets = [] } = useAssets()
  const { data: liabilities = [] } = useLiabilities()
  const { data: holdings = [] } = useHoldings()
  const { data: budgets = [] } = useBudgets()
  const { data: recurring = [] } = useRecurringItems()
  const { data: goals = [] } = useGoals()
  const { data: contributions = [] } = useContributions()
  const { data: categories = [] } = useCategories()
  const { data: insightStates = [] } = useInsights()
  const dismissInsight = useDismissInsight()
  const toast = useToast()

  const [section, setSection] = useState('all')
  const [severity, setSeverity] = useState('all')
  const [expanded, setExpanded] = useState(null)

  const asOf = today()
  const ctx = useMemo(
    () => ({
      transactions,
      categories,
      budgets,
      recurring,
      goals,
      contributions,
      accounts,
      holdings,
      liabilities,
      assets,
      asOf,
    }),
    [
      transactions,
      categories,
      budgets,
      recurring,
      goals,
      contributions,
      accounts,
      holdings,
      liabilities,
      assets,
      asOf,
    ],
  )

  const dismissedIds = useMemo(
    () => insightStates.filter((s) => s.dismissed).map((s) => s.id),
    [insightStates],
  )

  const allInsights = useMemo(() => deriveInsights(ctx, { dismissedIds }), [ctx, dismissedIds])
  const health = useMemo(() => financialHealth(ctx), [ctx])

  const filtered = allInsights.filter(
    (i) =>
      (section === 'all' || i.section === section) &&
      (severity === 'all' || i.severity === severity),
  )
  const priorities = allInsights
    .filter((i) => i.severity === 'danger' || i.severity === 'warning')
    .slice(0, 3)

  const dismiss = (insight) => {
    dismissInsight.mutate({ id: insight.id, patch: { dismissed: true } })
    toast({
      message: 'Insight dismissed',
      type: 'info',
      action: {
        label: 'Undo',
        onClick: () => dismissInsight.mutate({ id: insight.id, patch: { dismissed: false } }),
      },
    })
  }

  const score = health.score
  const pct = score ?? 0

  return (
    <PageContainer>
      <PageHeader
        title="Insights"
        subtitle="What your money is telling you"
        showSearch={false}
        showAddButton={false}
      />

      <div className="ins-hero">
        <div
          className="ins-ring"
          style={{
            background: `conic-gradient(var(--color-primary) ${pct * 3.6}deg, var(--color-surface-hover) 0)`,
          }}
          role="img"
          aria-label={`Financial health score ${score ?? 'unavailable'} out of 100`}
        >
          <div className="ins-ring-inner">
            <strong>{score ?? '—'}</strong>
            <span>health score</span>
          </div>
        </div>
        <ul className="ins-dims">
          {Object.entries(health.dimensions).map(([name, d]) => (
            <li key={name}>
              <span className="ins-dim-name">{DIMENSION_LABEL[name] ?? name}</span>
              <span className="ins-dim-bar">
                <span
                  className="ins-dim-fill"
                  style={{ width: `${d.score ?? 0}%`, opacity: d.score == null ? 0.2 : 1 }}
                />
              </span>
              <span className="ins-dim-score">{d.score ?? '—'}</span>
            </li>
          ))}
        </ul>
      </div>

      {priorities.length > 0 && (
        <section className="ins-section">
          <h2>Top priorities</h2>
          <ul className="ins-priority">
            {priorities.map((i) => (
              <li key={i.id} className={`severity-${i.severity}`}>
                <div>
                  <strong>{i.title}</strong>
                  <p>{i.explanation}</p>
                </div>
                {i.action?.to && (
                  <Link to={i.action.to} className="settings-btn primary">
                    {i.action.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="ins-filters">
        <select
          className="settings-select"
          aria-label="Filter by section"
          value={section}
          onChange={(e) => setSection(e.target.value)}
        >
          {SECTIONS.map((s) => (
            <option key={s} value={s}>
              {s === 'all' ? 'All sections' : s[0].toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
        <select
          className="settings-select"
          aria-label="Filter by severity"
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
        >
          <option value="all">All severities</option>
          <option value="danger">Critical</option>
          <option value="warning">Warning</option>
          <option value="info">Info</option>
          <option value="success">Good</option>
        </select>
      </div>

      {filtered.length === 0 && <p className="settings-hint">No insights match these filters.</p>}

      <ul className="ins-list">
        {filtered.map((i) => (
          <li key={i.id} className={`ins-item severity-${i.severity}`}>
            <div className="ins-item-main">
              <span className={`ins-sev sev-${i.severity}`}>{SEVERITY_LABEL[i.severity]}</span>
              <div>
                <strong>{i.title}</strong>
                <p>{i.explanation}</p>
                {i.metric && <em className="ins-metric">{i.metric}</em>}
                {expanded === i.id && i.why && <p className="ins-why">Why it matters: {i.why}</p>}
              </div>
            </div>
            <span className="ins-item-actions">
              {i.why && (
                <button
                  type="button"
                  className="settings-btn"
                  onClick={() => setExpanded(expanded === i.id ? null : i.id)}
                >
                  {expanded === i.id ? 'Less' : 'Why?'}
                </button>
              )}
              {i.action?.to && (
                <Link to={i.action.to} className="settings-btn">
                  {i.action.label}
                </Link>
              )}
              <button
                type="button"
                className="settings-btn"
                onClick={() => dismiss(i)}
                aria-label={`Dismiss ${i.title}`}
              >
                Dismiss
              </button>
            </span>
          </li>
        ))}
      </ul>

      <style>{`
        .ins-hero { display: flex; gap: 24px; align-items: center; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 16px; padding: 24px; flex-wrap: wrap; margin-bottom: 20px; }
        .ins-ring { width: 140px; height: 140px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex: none; }
        .ins-ring-inner { width: 104px; height: 104px; border-radius: 50%; background: var(--color-surface); display: flex; flex-direction: column; align-items: center; justify-content: center; }
        .ins-ring-inner strong { font-size: 30px; }
        .ins-ring-inner span { font-size: 11px; color: var(--color-text-muted); text-transform: uppercase; }
        .ins-dims { list-style: none; margin: 0; padding: 0; flex: 1; min-width: 240px; display: flex; flex-direction: column; gap: 8px; }
        .ins-dims li { display: grid; grid-template-columns: 130px 1fr 32px; align-items: center; gap: 10px; font-size: 13px; }
        .ins-dim-name { color: var(--color-text-muted); }
        .ins-dim-bar { height: 8px; background: var(--color-surface-hover); border-radius: 999px; overflow: hidden; }
        .ins-dim-fill { display: block; height: 100%; background: var(--color-primary); }
        .ins-dim-score { font-weight: 700; text-align: right; }
        .ins-section { margin-top: 20px; }
        .ins-section h2 { font-size: 15px; margin: 0 0 10px; }
        .ins-priority { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
        .ins-priority li { display: flex; align-items: center; justify-content: space-between; gap: 14px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; padding: 14px 16px; }
        .ins-priority li.severity-danger { border-left: 3px solid var(--color-danger); }
        .ins-priority li.severity-warning { border-left: 3px solid var(--color-warning); }
        .ins-priority strong { display: block; margin-bottom: 4px; }
        .ins-priority p { margin: 0; font-size: 13px; color: var(--color-text-muted); }
        .ins-filters { display: flex; gap: 8px; margin: 18px 0 12px; max-width: 420px; }
        .ins-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
        .ins-item { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; padding: 12px 14px; flex-wrap: wrap; }
        .ins-item.severity-danger { border-left: 3px solid var(--color-danger); }
        .ins-item.severity-warning { border-left: 3px solid var(--color-warning); }
        .ins-item-main { display: flex; gap: 12px; align-items: flex-start; flex: 1; min-width: 220px; }
        .ins-sev { flex: none; font-size: 10px; font-weight: 700; text-transform: uppercase; padding: 3px 8px; border-radius: 999px; margin-top: 2px; }
        .sev-danger { background: #FDECEC; color: var(--color-danger); }
        .sev-warning { background: #FFF4E0; color: var(--color-warning); }
        .sev-info { background: var(--color-surface-hover); color: var(--color-text-muted); }
        .sev-success { background: #E8F6EF; color: var(--color-success); }
        .ins-item-main p { margin: 4px 0 0; font-size: 13px; color: var(--color-text-muted); }
        .ins-metric { display: block; font-style: normal; font-size: 12px; color: var(--color-text-muted); margin-top: 4px; }
        .ins-why { margin-top: 8px !important; padding: 8px 10px; background: var(--color-surface-hover); border-radius: 8px; }
        .ins-item-actions { display: flex; gap: 6px; flex-wrap: wrap; }
        @media (max-width: 700px) { .ins-hero { flex-direction: column; align-items: flex-start; } }
      `}</style>
    </PageContainer>
  )
}
