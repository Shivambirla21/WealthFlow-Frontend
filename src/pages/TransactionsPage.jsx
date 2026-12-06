import { useState } from 'react'
import GlobalHeader from '../components/layout/GlobalHeader.jsx'
import TransactionSummary from '../components/transactions/TransactionSummary'
import TransactionFilters from '../components/transactions/TransactionFilters'
import TransactionTable from '../components/transactions/TransactionTable'
import TransactionModal from '../components/transactions/TransactionModal'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'

export default function TransactionsPage() {
  useDocumentTitle('Transactions')
  const [activeTab, setActiveTab] = useState('all')
  const [showModal, setShowModal] = useState(false)

  const handleAddTransaction = () => setShowModal(true)
  const handleModalClose = () => setShowModal(false)
  const handleModalSave = (transaction) => {
    void transaction
  }

  return (
    <>
      <main className="transactions-main">
        <GlobalHeader
          title="Transactions"
          subtitle="Every rupee in and out, in one place"
          showSearch={true}
          showAddButton={true}
          addButtonText="Add transaction"
          onAddClick={handleAddTransaction}
        />

        <TransactionSummary />

        <div className="transactions-card">
          <TransactionFilters
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onSearch={() => {}}
          />

          <TransactionTable activeTab={activeTab} currency="₹" />
        </div>
      </main>

      <TransactionModal isOpen={showModal} onClose={handleModalClose} onSave={handleModalSave} />

      <style>{`
        .transactions-main {
          flex: 1;
          min-width: 0;
          padding: 28px 40px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .transactions-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 16px;
          overflow: hidden;
        }

        @media (max-width: 1400px) {
          .transactions-main {
            padding: 20px 24px;
          }
        }

        @media (max-width: 768px) {
          .transactions-main {
            padding: 16px;
          }
        }
      `}</style>
    </>
  )
}
