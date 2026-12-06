import { useState } from 'react'
import GlobalHeader from '../components/layout/GlobalHeader.jsx'
import TransactionModal from '../components/transactions/TransactionModal.jsx'
import CashFlowSummary from '../components/cash-flow/CashFlowSummary'
import IncomeVsExpenses from '../components/cash-flow/IncomeVsExpenses'
import CashFlowTrend from '../components/cash-flow/CashFlowTrend'
import CashFlowByCategory from '../components/cash-flow/CashFlowByCategory'
import MonthlyComparison from '../components/cash-flow/MonthlyComparison'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'

export default function CashFlowPage() {
  useDocumentTitle('Cash Flow')
  const [showModal, setShowModal] = useState(false)

  const handleAdd = () => setShowModal(true)

  return (
    <>
      <main className="cashflow-main">
        <GlobalHeader
          title="Cash Flow"
          subtitle="Money in, money out, and what's left"
          showSearch={false}
          showAddButton={true}
          addButtonText="Add"
          onAddClick={handleAdd}
        />

        <CashFlowSummary />

        <IncomeVsExpenses />

        <div className="cashflow-row equal">
          <CashFlowTrend />
          <CashFlowByCategory />
        </div>

        <MonthlyComparison />
      </main>

      <TransactionModal isOpen={showModal} onClose={() => setShowModal(false)} />

      <style>{`
        .cashflow-main {
          flex: 1;
          min-width: 0;
          padding: 28px 40px 48px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .cashflow-row {
          display: grid;
          gap: 20px;
        }

        .cashflow-row.equal {
          grid-template-columns: 1fr 1fr;
        }

        @media (max-width: 1400px) {
          .cashflow-main {
            padding: 20px 24px;
          }
        }

        @media (max-width: 768px) {
          .cashflow-main {
            padding: 16px;
          }

          .cashflow-row {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </>
  )
}
