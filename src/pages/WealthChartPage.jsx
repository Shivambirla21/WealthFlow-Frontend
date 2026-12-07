import { useMemo, useState } from 'react'
import PageContainer from '../components/layout/PageContainer.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import MoneyText from '../components/ui/MoneyText.jsx'
import { useSnapshots } from '../hooks/queries/useSnapshots.js'
import { snapshotHistory } from '../domain/netWorth.js'
import { useTransactions } from '../hooks/queries/useTransactions.js'
import { computeNetWorth } from '../domain/netWorth.js'
import { useAccounts, useAccountBalances } from '../hooks/queries/useAccounts.js'
import { useAssets } from '../hooks/queries/useAssets.js'
import { useLiabilities } from '../hooks/queries/useLiabilities.js'
import { useHoldings } from '../hooks/queries/useHoldings.js'
import { today } from '../utils/clock.js'
import { addDays } from '../utils/date.js'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'

const TIMEFRAMES = [
  { id: '1D', days: 1 },
  { id: '1W', days: 7 },
  { id: '1M', days: 30 },
  { id: '1Y', days: 365 },
]

// Fill gaps of up to 3 days by linear interpolation; filled points are
// flagged `estimated` and badged in the UI.
function withEstimates(history, startDate) {
  const byDate = new Map(history.map((s) => [s.date, s]))
  const points = []
  let cursor = startDate
  const end = history[history.length - 1]?.date
  let guard = 0
  while (end && cursor <= end && guard < 400) {
    if (byDate.has(cursor)) {
      points.push({ ...byDate.get(cursor), estimated: false })
    } else {
      // find nearest recorded neighbours
      const prev = [...byDate.keys()].filter((d) => d < cursor).pop()
      const next = [...byDate.keys()].find((d) => d > cursor)
      if (prev && next) {
        const gap = (Date.parse(next) - Date.parse(prev)) / 86400000
        const pos = (Date.parse(cursor) - Date.parse(prev)) / 86400000
        if (gap <= 4) {
          const a = byDate.get(prev)
          const b = byDate.get(next)
          const t = pos / gap
          points.push({
            date: cursor,
            netWorth: Math.round(a.netWorth + (b.netWorth - a.netWorth) * t),
            assets: Math.round(a.assets + (b.assets - a.assets) * t),
            liabilities: Math.round(a.liabilities + (b.liabilities - a.liabilities) * t),
            estimated: true,
          })
        }
      }
    }
    cursor = addDays(cursor, 1)
    guard += 1
  }
  return points
}

const W = 760
const H = 240
const PAD = 10

export default function WealthChartPage() {
  useDocumentTitle('Wealth Chart')
  const { data: snapshots = [] } = useSnapshots()
  const { data: transactions = [] } = useTransactions()
  const { data: accounts = [] } = useAccounts()
  const { balances } = useAccountBalances()
  const { data: assets = [] } = useAssets()
  const { data: liabilities = [] } = useLiabilities()
  const { data: holdings = [] } = useHoldings()

  const [timeframe, setTimeframe] = useState('1M')
  const [hover, setHover] = useState(null)

  const asOf = today()
  const history = useMemo(() => snapshotHistory(snapshots), [snapshots])

  const live = useMemo(
    () => computeNetWorth({ accounts, transactions, assets, liabilities, holdings }),
    [accounts, transactions, assets, liabilities, holdings],
  )
  const accountsTotal = useMemo(() => [...balances.values()].reduce((s, v) => s + v, 0), [balances])
  void accountsTotal

  const tf = TIMEFRAMES.find((t) => t.id === timeframe)
  const points = useMemo(() => {
    if (history.length === 0) return []
    const start = addDays(asOf, -tf.days)
    const recorded = history.filter((s) => s.date >= start)
    if (recorded.length === 0) return []
    const series = withEstimates(history, recorded[0].date > start ? recorded[0].date : start)
    // append today's live estimate if newer than last snapshot
    const last = series[series.length - 1]
    if (last && last.date < asOf) {
      series.push({
        date: asOf,
        netWorth: live.netWorth,
        assets: live.assets,
        liabilities: live.liabilities,
        estimated: true,
      })
    }
    return series
  }, [history, tf, asOf, live])

  const chart = useMemo(() => {
    if (points.length === 0) return null
    const values = points.map((p) => p.netWorth)
    const min = Math.min(...values)
    const max = Math.max(...values)
    const span = max - min || 1
    const stepX = points.length > 1 ? (W - PAD * 2) / (points.length - 1) : 0
    const pts = points.map((p, i) => ({
      x: PAD + i * stepX,
      y: H - PAD - ((p.netWorth - min) / span) * (H - PAD * 2),
      p,
    }))
    return {
      pts,
      line: pts.map((p) => `${p.x},${p.y}`).join(' '),
      area: `${PAD},${H - PAD} ${pts.map((p) => `${p.x},${p.y}`).join(' ')} ${W - PAD},${H - PAD}`,
      min,
      max,
    }
  }, [points])

  const enoughHistory = history.length >= 7

  const onMove = (e) => {
    if (!chart) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * W
    let best = chart.pts[0]
    for (const p of chart.pts) if (Math.abs(p.x - x) < Math.abs(best.x - x)) best = p
    setHover(best.p)
  }

  const change = points.length > 1 ? points[points.length - 1].netWorth - points[0].netWorth : null

  return (
    <PageContainer>
      <PageHeader
        title="Wealth Chart"
        subtitle="Your net worth over time"
        showSearch={false}
        showAddButton={false}
      />

      {!enoughHistory && (
        <div className="wc-empty">
          <p>We're still building your history — check back after a few more days of snapshots.</p>
          <p className="settings-hint">
            {history.length} day{history.length === 1 ? '' : 's'} recorded so far (need 7).
            Snapshots are taken automatically each day.
          </p>
        </div>
      )}

      {enoughHistory && (
        <>
          <div className="wc-controls">
            <div className="wc-periods">
              {TIMEFRAMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`cf-chip${timeframe === t.id ? ' active' : ''}`}
                  onClick={() => setTimeframe(t.id)}
                >
                  {t.id}
                </button>
              ))}
            </div>
            {change != null && points.length > 1 && (
              <span className={`wc-change ${change >= 0 ? 'pos' : 'neg'}`}>
                {change >= 0 ? '▲' : '▼'} <MoneyText value={Math.abs(change)} />
              </span>
            )}
          </div>

          <section className="wc-card">
            {chart ? (
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="wc-chart"
                onMouseMove={onMove}
                onMouseLeave={() => setHover(null)}
                role="img"
                aria-label="Net worth chart"
              >
                <polygon points={chart.area} className="wc-area" />
                <polyline points={chart.line} className="wc-line" />
                {chart.pts.map((p, i) =>
                  p.p.estimated ? (
                    <circle key={i} cx={p.x} cy={p.y} r="3" className="wc-est" />
                  ) : null,
                )}
                {hover && (
                  <line
                    x1={chart.pts.find((p) => p.p === hover)?.x}
                    x2={chart.pts.find((p) => p.p === hover)?.x}
                    y1={PAD}
                    y2={H - PAD}
                    className="wc-cursor"
                  />
                )}
              </svg>
            ) : (
              <p className="settings-hint">No snapshot data in this range yet.</p>
            )}
            {hover && (
              <div className="wc-tooltip">
                <strong>
                  {hover.date}
                  {hover.estimated && <em className="wc-est-badge">est.</em>}
                </strong>
                <span>
                  Net worth <MoneyText value={hover.netWorth} />
                </span>
                <span>
                  Assets <MoneyText value={hover.assets} />
                </span>
                <span>
                  Liabilities <MoneyText value={hover.liabilities} />
                </span>
              </div>
            )}
            <p className="settings-hint wc-legend">
              <span className="wc-est-badge">est.</span> = interpolated or live value
            </p>
          </section>
        </>
      )}

      <style>{`
        .wc-controls { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; flex-wrap: wrap; }
        .wc-periods { display: flex; gap: 8px; }
        .cf-chip { padding: 6px 14px; border: 1px solid var(--color-border); background: var(--color-surface); color: var(--color-text-muted); border-radius: 999px; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
        .cf-chip.active { background: var(--color-primary); border-color: var(--color-primary); color: #fff; }
        .wc-change { font-weight: 700; font-size: 15px; }
        .wc-change.pos { color: var(--color-success); }
        .wc-change.neg { color: var(--color-danger); }
        .wc-card { position: relative; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 16px; padding: 16px; }
        .wc-chart { width: 100%; height: 240px; display: block; }
        .wc-area { fill: var(--color-primary); opacity: 0.12; }
        .wc-line { fill: none; stroke: var(--color-primary); stroke-width: 2; }
        .wc-est { fill: var(--color-warning); }
        .wc-cursor { stroke: var(--color-text-muted); stroke-width: 1; stroke-dasharray: 4; }
        .wc-tooltip { position: absolute; top: 16px; right: 16px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 10px; padding: 10px 14px; display: flex; flex-direction: column; gap: 4px; font-size: 13px; box-shadow: 0 4px 16px rgba(0,0,0,0.08); }
        .wc-est-badge { font-style: normal; font-size: 10px; font-weight: 700; text-transform: uppercase; background: #FFF4E0; color: var(--color-warning); border-radius: 999px; padding: 1px 7px; margin-left: 8px; vertical-align: middle; }
        .wc-legend { margin: 10px 0 0; }
        .wc-empty { background: var(--color-surface); border: 1px dashed var(--color-border); border-radius: 16px; padding: 40px; text-align: center; }
        .wc-empty p { margin: 0 0 8px; }
      `}</style>
    </PageContainer>
  )
}
