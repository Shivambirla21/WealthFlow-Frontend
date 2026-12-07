import { useMemo, useState } from 'react'
import PageContainer from '../components/layout/PageContainer.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import MoneyText from '../components/ui/MoneyText.jsx'
import { useSnapshots } from '../hooks/queries/useSnapshots.js'
import { useAccounts, useAccountBalances } from '../hooks/queries/useAccounts.js'
import { useTransactions } from '../hooks/queries/useTransactions.js'
import { useAssets } from '../hooks/queries/useAssets.js'
import { useLiabilities } from '../hooks/queries/useLiabilities.js'
import { useHoldings } from '../hooks/queries/useHoldings.js'
import { computeNetWorth, snapshotHistory, netWorthChange } from '../domain/netWorth.js'
import { assetTotal, liabilityTotal, holdingsTotalValue } from '../domain/netWorth.js'
import { addMonths } from '../utils/date.js'
import { today } from '../utils/clock.js'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'

const RANGES = [
  { id: '1M', months: 1 },
  { id: '6M', months: 6 },
  { id: '1Y', months: 12 },
  { id: '5Y', months: 60 },
  { id: 'ALL', months: null },
]

export default function NetWorthPage() {
  useDocumentTitle('Net Worth')
  const { data: snapshots = [] } = useSnapshots()
  const { data: accounts = [] } = useAccounts()
  const { balances } = useAccountBalances()
  const { data: transactions = [] } = useTransactions()
  const { data: assets = [] } = useAssets()
  const { data: liabilities = [] } = useLiabilities()
  const { data: holdings = [] } = useHoldings()
  const [range, setRange] = useState('6M')
  const [hover, setHover] = useState(null)

  const current = useMemo(
    () => computeNetWorth({ accounts, transactions, assets, liabilities, holdings }),
    [accounts, transactions, assets, liabilities, holdings],
  )

  const history = useMemo(() => snapshotHistory(snapshots), [snapshots])

  const filtered = useMemo(() => {
    const def = RANGES.find((r) => r.id === range)
    if (!def.months) return history
    const start = addMonths(today(), -def.months)
    return history.filter((s) => s.date >= start)
  }, [history, range])

  const change = useMemo(() => {
    const def = RANGES.find((r) => r.id === range)
    if (!def.months || filtered.length < 2) return null
    return netWorthChange(history, {
      startDate: filtered[0].date,
      endDate: filtered[filtered.length - 1].date,
    })
  }, [history, filtered, range])

  // Chart geometry
  const W = 720
  const H = 220
  const PAD = 8
  const chart = useMemo(() => {
    if (filtered.length === 0) return null
    const values = filtered.map((s) => s.netWorth)
    const min = Math.min(...values)
    const max = Math.max(...values)
    const span = max - min || 1
    const stepX = filtered.length > 1 ? (W - PAD * 2) / (filtered.length - 1) : 0
    const points = filtered.map((s, i) => ({
      x: PAD + i * stepX,
      y: H - PAD - ((s.netWorth - min) / span) * (H - PAD * 2),
      snap: s,
    }))
    const line = points.map((p) => `${p.x},${p.y}`).join(' ')
    const area = `${PAD},${H - PAD} ${line} ${W - PAD},${H - PAD}`
    return { points, line, area, min, max }
  }, [filtered])

  const breakdown = useMemo(() => {
    const accountTotal = [...balances.values()].reduce((s, v) => s + v, 0)
    return {
      accounts: accountTotal,
      assets: assetTotal(assets),
      holdings: holdingsTotalValue(holdings),
      liabilities: liabilityTotal(liabilities),
    }
  }, [balances, assets, holdings, liabilities])

  const onMove = (e) => {
    if (!chart) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * W
    let best = chart.points[0]
    for (const p of chart.points) if (Math.abs(p.x - x) < Math.abs(best.x - x)) best = p
    setHover(best.snap)
  }

  return (
    <PageContainer>
      <PageHeader
        title="Net Worth"
        subtitle="Your total wealth at a glance"
        showSearch={false}
        showAddButton={false}
      />

      <div className="nw-hero">
        <span className="nw-hero-label">Net worth</span>
        <MoneyText value={current.netWorth} className="nw-hero-value" />
        {change && (
          <span className={`nw-change ${change.change >= 0 ? 'pos' : 'neg'}`}>
            {change.change >= 0 ? '▲' : '▼'} <MoneyText value={Math.abs(change.change)} /> (
            {change.changePercent != null ? `${(change.changePercent * 100).toFixed(1)}%` : '—'})
          </span>
        )}
        <span className="nw-hero-sub">
          Assets <MoneyText value={current.assets} /> · Liabilities{' '}
          <MoneyText value={current.liabilities} />
        </span>
      </div>

      <div className="nw-ranges">
        {RANGES.map((r) => (
          <button
            key={r.id}
            type="button"
            className={`cf-chip${range === r.id ? ' active' : ''}`}
            onClick={() => setRange(r.id)}
          >
            {r.id}
          </button>
        ))}
      </div>

      <section className="nw-chart-card">
        {chart ? (
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="nw-chart"
            onMouseMove={onMove}
            onMouseLeave={() => setHover(null)}
            role="img"
            aria-label="Net worth over time"
          >
            <polygon points={chart.area} className="nw-area" />
            <polyline points={chart.line} className="nw-line" />
            {hover && (
              <g>
                <line
                  x1={chart.points.find((p) => p.snap === hover)?.x}
                  x2={chart.points.find((p) => p.snap === hover)?.x}
                  y1={PAD}
                  y2={H - PAD}
                  className="nw-cursor"
                />
              </g>
            )}
          </svg>
        ) : (
          <p className="settings-hint">Not enough snapshot history yet — data builds daily.</p>
        )}
        {hover && (
          <div className="nw-tooltip">
            <strong>{hover.date}</strong>
            <span>
              Assets <MoneyText value={hover.assets} />
            </span>
            <span>
              Liabilities <MoneyText value={hover.liabilities} />
            </span>
            <span>
              Net worth <MoneyText value={hover.netWorth} />
            </span>
          </div>
        )}
      </section>

      <section className="nw-breakdown">
        <h2>Breakdown</h2>
        <ul className="nw-breakdown-list">
          <li>
            <span>Accounts</span>
            <MoneyText value={breakdown.accounts} />
          </li>
          <li>
            <span>Assets</span>
            <MoneyText value={breakdown.assets} />
          </li>
          <li>
            <span>Investments</span>
            <MoneyText value={breakdown.holdings} />
          </li>
          <li className="neg">
            <span>Liabilities</span>
            <MoneyText value={-breakdown.liabilities} />
          </li>
          <li className="total">
            <span>Net worth</span>
            <MoneyText value={current.netWorth} />
          </li>
        </ul>
      </section>

      <style>{`
        .nw-hero { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 16px; padding: 24px; display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
        .nw-hero-label { font-size: 13px; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.05em; }
        .nw-hero-value { font-size: 40px; font-weight: 800; }
        .nw-change { font-size: 14px; font-weight: 700; }
        .nw-change.pos { color: var(--color-success); }
        .nw-change.neg { color: var(--color-danger); }
        .nw-hero-sub { font-size: 13px; color: var(--color-text-muted); }
        .nw-ranges { display: flex; gap: 8px; margin-bottom: 14px; }
        .cf-chip { padding: 6px 14px; border: 1px solid var(--color-border); background: var(--color-surface); color: var(--color-text-muted); border-radius: 999px; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
        .cf-chip.active { background: var(--color-primary); border-color: var(--color-primary); color: #fff; }
        .nw-chart-card { position: relative; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 16px; padding: 16px; }
        .nw-chart { width: 100%; height: 220px; display: block; }
        .nw-area { fill: var(--color-primary); opacity: 0.12; }
        .nw-line { fill: none; stroke: var(--color-primary); stroke-width: 2; }
        .nw-cursor { stroke: var(--color-text-muted); stroke-width: 1; stroke-dasharray: 4; }
        .nw-tooltip { position: absolute; top: 16px; right: 16px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 10px; padding: 10px 14px; display: flex; flex-direction: column; gap: 4px; font-size: 13px; box-shadow: 0 4px 16px rgba(0,0,0,0.08); }
        .nw-breakdown { margin-top: 20px; }
        .nw-breakdown h2 { font-size: 15px; margin: 0 0 10px; }
        .nw-breakdown-list { list-style: none; margin: 0; padding: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; }
        .nw-breakdown-list li { display: flex; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid var(--color-border); font-size: 14px; }
        .nw-breakdown-list li:last-child { border-bottom: none; }
        .nw-breakdown-list li.total { font-weight: 700; font-size: 16px; }
        .nw-breakdown-list li.neg span:first-child { color: var(--color-danger); }
      `}</style>
    </PageContainer>
  )
}
