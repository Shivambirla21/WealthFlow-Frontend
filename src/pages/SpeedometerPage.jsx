import { useMemo, useState } from 'react'
import PageContainer from '../components/layout/PageContainer.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import MoneyText from '../components/ui/MoneyText.jsx'
import VelocityGauge from '../components/speedometer/VelocityGauge.jsx'
import { useTransactions } from '../hooks/queries/useTransactions.js'
import { useLiabilities } from '../hooks/queries/useLiabilities.js'
import { useAssets } from '../hooks/queries/useAssets.js'
import { wealthVelocity, freedomClock } from '../domain/velocity.js'
import { computeNetWorth } from '../domain/netWorth.js'
import { useAccounts, useAccountBalances } from '../hooks/queries/useAccounts.js'
import { useHoldings } from '../hooks/queries/useHoldings.js'
import { useGoals } from '../hooks/queries/useGoals.js'
import { useContributions } from '../hooks/queries/useGoals.js'
import { today } from '../utils/clock.js'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'

const PERIODS = [
  { id: 'perMinute', label: '/ min' },
  { id: 'perHour', label: '/ hour' },
  { id: 'perDay', label: '/ day' },
  { id: 'perMonth', label: '/ month' },
  { id: 'perYear', label: '/ year' },
]

export default function SpeedometerPage() {
  useDocumentTitle('Speedometer')
  const { data: transactions = [] } = useTransactions()
  const { data: liabilities = [] } = useLiabilities()
  const { data: assets = [] } = useAssets()
  const { data: accounts = [] } = useAccounts()
  const { balances } = useAccountBalances()
  const { data: holdings = [] } = useHoldings()
  const { data: goals = [] } = useGoals()
  const { data: contributions = [] } = useContributions()

  const [period, setPeriod] = useState('perDay')

  const asOf = today()
  const velocity = useMemo(
    () => wealthVelocity({ transactions, liabilities, assets, asOf }),
    [transactions, liabilities, assets, asOf],
  )
  const netWorth = useMemo(() => {
    const accountTotal = [...balances.values()].reduce((s, v) => s + v, 0)
    void accountTotal
    return computeNetWorth({ accounts, transactions, assets, liabilities, holdings })
  }, [accounts, transactions, assets, liabilities, holdings, balances])

  const clock = useMemo(() => {
    const remaining = goals
      .map((g) => {
        const saved = contributions
          .filter((c) => c.goalId === g.id)
          .reduce((s, c) => s + c.amount, 0)
        return Math.max(0, (g.targetAmount ?? 0) - saved)
      })
      .reduce((s, v) => s + v, 0)
    const monthlySavings = Math.max(0, velocity.perMonth)
    return freedomClock({
      targetAmount: remaining,
      netWorth: netWorth.netWorth,
      monthlySavings,
      asOf,
    })
  }, [goals, contributions, velocity, netWorth, asOf])

  const value = velocity[period]
  const gaugeMax = useMemo(() => {
    const c = velocity.components
    return Math.max(1, Math.abs(c.incomePerDay), Math.abs(value)) * 1.5
  }, [velocity, value])

  const hasData = transactions.length > 0

  return (
    <PageContainer>
      <PageHeader
        title="Wealth Speedometer"
        subtitle="How fast your wealth is moving"
        showSearch={false}
        showAddButton={false}
      />

      {!hasData && <p className="settings-hint">Add transactions to see your wealth velocity.</p>}

      <div className="spd-hero">
        <VelocityGauge value={value} max={gaugeMax} calm={Math.abs(value) < gaugeMax * 0.05} />
        <div className="spd-readout">
          <MoneyText value={value} className="spd-value" />
          <span className="spd-unit">{PERIODS.find((p) => p.id === period)?.label}</span>
          <div className="spd-periods">
            {PERIODS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`cf-chip${period === p.id ? ' active' : ''}`}
                onClick={() => setPeriod(p.id)}
              >
                {p.label.replace('/', '')}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="spd-section">
        <h2>What's driving it</h2>
        <ul className="spd-components">
          {[
            ['Income', velocity.components.incomePerDay],
            ['Expenses', -velocity.components.expensePerDay],
            ['Loan interest', -velocity.components.interestPerDay],
            ['Asset growth (est.)', velocity.components.assetGrowthPerDay],
          ].map(([label, v]) => (
            <li key={label}>
              <span>{label}</span>
              <MoneyText value={v} signed />
              <span className="spd-perday">/day</span>
            </li>
          ))}
        </ul>
        <p className="settings-hint">
          Based on the last {velocity.lookbackDays} days of transactions
          {velocity.assetGrowth.estimate ? ' · asset growth is estimated from valuations' : ''}.
        </p>
      </section>

      <section className="spd-section">
        <h2>Freedom clock</h2>
        {clock.alreadyThere ? (
          <p>Your net worth already covers your remaining goals.</p>
        ) : clock.months == null ? (
          <p>Set a positive savings rate to estimate your freedom date.</p>
        ) : (
          <p>
            At your current pace, your remaining goals are funded in about{' '}
            <strong>{clock.months} months</strong>
            {clock.targetDate && ` (around ${clock.targetDate})`}.
          </p>
        )}
      </section>

      <style>{`
        .spd-hero { display: flex; gap: 24px; align-items: center; flex-wrap: wrap; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 16px; padding: 20px; }
        .spd-readout { display: flex; flex-direction: column; gap: 10px; }
        .spd-value { font-size: 36px; font-weight: 800; }
        .spd-unit { color: var(--color-text-muted); font-size: 14px; }
        .spd-periods { display: flex; gap: 6px; flex-wrap: wrap; }
        .cf-chip { padding: 5px 12px; border: 1px solid var(--color-border); background: var(--color-surface); color: var(--color-text-muted); border-radius: 999px; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; }
        .cf-chip.active { background: var(--color-primary); border-color: var(--color-primary); color: #fff; }
        .spd-section { margin-top: 20px; }
        .spd-section h2 { font-size: 15px; margin: 0 0 10px; }
        .spd-components { list-style: none; margin: 0; padding: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; }
        .spd-components li { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-bottom: 1px solid var(--color-border); font-size: 14px; }
        .spd-components li:last-child { border-bottom: none; }
        .spd-perday { color: var(--color-text-muted); font-size: 12px; }
        .settings-hint { margin: 10px 0 0; }
      `}</style>
    </PageContainer>
  )
}
