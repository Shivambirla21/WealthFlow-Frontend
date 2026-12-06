import { useState } from 'react'
import GlobalHeader from '../components/layout/GlobalHeader.jsx'
import GoalsSummary from '../components/goals/GoalsSummary'
import GoalsGrid from '../components/goals/GoalsGrid'
import GoalsDetail from '../components/goals/GoalsDetail'
import GoalModal from '../components/goals/GoalModal.jsx'
import { sampleGoals } from '../data/sample/goals.js'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'
import { useSettings } from '../hooks/useSettings.js'

export default function GoalsPage() {
  useDocumentTitle('Goals')
  const { format } = useSettings()
  const [goals, setGoals] = useState(sampleGoals)
  const [selectedGoal, setSelectedGoal] = useState(null)
  const [showToast, setShowToast] = useState(false)
  const [showModal, setShowModal] = useState(false)

  const handleCreateGoal = () => setShowModal(true)

  const handleSaveGoal = (goalData) => {
    const goal = { ...goalData, id: Math.max(0, ...goals.map((g) => g.id)) + 1 }
    setGoals((current) => [...current, goal])
    setSelectedGoal(goal)
  }

  const handleSelectGoal = (goal) => {
    setSelectedGoal(goal)
  }

  const handleContribute = (goal) => {
    const updatedGoal = { ...goal, current: Math.min(goal.current + goal.monthly, goal.target) }
    setGoals((current) => current.map((g) => (g.id === goal.id ? updatedGoal : g)))
    setSelectedGoal(updatedGoal)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 2200)
  }

  return (
    <div className="goals-page">
      <GlobalHeader
        title="Goals"
        subtitle="Track what you're saving for"
        showSearch={false}
        showAddButton={true}
        addButtonText="Create goal"
        onAddClick={handleCreateGoal}
      />

      <GoalsSummary />

      <GoalsGrid goals={goals} onSelectGoal={handleSelectGoal} />

      <GoalsDetail goal={selectedGoal} onContribute={handleContribute} />

      <GoalModal isOpen={showModal} onClose={() => setShowModal(false)} onSave={handleSaveGoal} />

      {showToast && (
        <div className="toast show">
          ✓ {format(selectedGoal?.monthly || 0)} added to {selectedGoal?.name}
        </div>
      )}

      <style>{`
        .goals-page {
          flex: 1;
          min-width: 0;
          padding: 28px 40px 56px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .toast {
          position: fixed;
          right: 28px;
          bottom: 28px;
          background: var(--surface);
          border: 1px solid var(--success);
          color: var(--text);
          padding: 12px 18px;
          border-radius: 12px;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.24);
          opacity: 0;
          transform: translateY(10px);
          transition: 0.3s ease;
          pointer-events: none;
        }

        .toast.show {
          opacity: 1;
          transform: none;
        }

        @media (max-width: 1400px) {
          .goals-page {
            padding: 20px 24px;
          }
        }

        @media (max-width: 768px) {
          .goals-page {
            padding: 16px;
          }
        }
      `}</style>
    </div>
  )
}
