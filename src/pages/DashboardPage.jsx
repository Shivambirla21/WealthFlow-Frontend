import { useState } from 'react'
import { now } from '../utils/clock.js'
import { getGreeting } from '../utils/greeting.js'
import GlobalHeader from '../components/layout/GlobalHeader.jsx'
import TransactionModal from '../components/transactions/TransactionModal.jsx'
import StatCards from '../components/dashboard/StatCards'
import NetWorthChart from '../components/dashboard/NetWorthChart'
import CashFlowChart from '../components/dashboard/CashFlowChart'
import SpendingBreakdown from '../components/dashboard/SpendingBreakdown'
import BudgetHealth from '../components/dashboard/BudgetHealth'
import RecentTransactions from '../components/dashboard/RecentTransactions'
import UpcomingPayments from '../components/dashboard/UpcomingPayments'
import FinancialInsights from '../components/dashboard/FinancialInsights'
import GoalsProgress from '../components/dashboard/GoalsProgress'
import { useAuth } from '../hooks/useAuth.js'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'

export default function DashboardPage({ currency = '₹' }) {
  useDocumentTitle('Dashboard')
  const { userName } = useAuth()
  const [showModal, setShowModal] = useState(false)

  return (
    <>
      <main className="dashboard-main">
        <GlobalHeader
          title={`Good ${getGreeting(now().getHours())}, ${userName.split(' ')[0]}`}
          subtitle="Here's your financial overview for today"
          showSearch={true}
          showAddButton={true}
          addButtonText="Add transaction"
          onAddClick={() => setShowModal(true)}
        />

        <StatCards currency={currency} />

        <div className="dashboard-row" style={{ gridTemplateColumns: '2fr 1fr' }}>
          <NetWorthChart currency={currency} />
          <CashFlowChart currency={currency} />
        </div>

        <div className="dashboard-row" style={{ gridTemplateColumns: '1.2fr 1fr' }}>
          <SpendingBreakdown currency={currency} />
          <BudgetHealth currency={currency} />
        </div>

        <div className="dashboard-row" style={{ gridTemplateColumns: '1.6fr 1fr' }}>
          <RecentTransactions currency={currency} />
          <UpcomingPayments currency={currency} />
        </div>

        <div className="dashboard-row" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <FinancialInsights />
          <GoalsProgress currency={currency} />
        </div>
      </main>

      <TransactionModal isOpen={showModal} onClose={() => setShowModal(false)} />

      <style>{`
        html[data-theme="dark"] .chart-card {
          box-shadow: none;
        }

        .dashboard-main {
          flex: 1;
          min-width: 0;
          padding: 28px 40px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .dashboard-row {
          display: grid;
          gap: 20px;
        }

        @media (max-width: 1400px) {
          .dashboard-main {
            padding: 20px 24px;
          }
        }

        @media (max-width: 1200px) {
          .dashboard-row[style*="2fr 1fr"] {
            grid-template-columns: 1fr !important;
          }

          .dashboard-row[style*="1.6fr 1fr"] {
            grid-template-columns: 1fr !important;
          }

          .dashboard-row[style*="1.2fr 1fr"] {
            grid-template-columns: 1fr !important;
          }
        }

        @media (max-width: 768px) {
          .dashboard-main {
            padding: 16px;
          }

          .dashboard-row {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </>
  )
}
