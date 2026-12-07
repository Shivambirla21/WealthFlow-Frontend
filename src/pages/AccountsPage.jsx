import { useMemo, useState } from 'react'
import PageContainer from '../components/layout/PageContainer.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import Drawer from '../components/ui/Drawer.jsx'
import Modal from '../components/ui/Modal.jsx'
import MoneyInput from '../components/ui/MoneyInput.jsx'
import MoneyText from '../components/ui/MoneyText.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import {
  useAccounts,
  useAccountBalances,
  useCreateAccount,
  useUpdateAccount,
  useDeleteAccount,
} from '../hooks/queries/useAccounts.js'
import { useTransactions } from '../hooks/queries/useTransactions.js'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'
import { formatDate } from '../utils/date.js'
import { useToast } from '../hooks/useToast.js'

const TYPE_LABELS = {
  bank: 'Bank accounts',
  cash: 'Cash',
  'credit-card': 'Credit cards',
  wallet: 'Wallets',
  investment: 'Investments',
  loan: 'Loans',
}

const TYPE_ORDER = ['bank', 'cash', 'credit-card', 'wallet', 'investment', 'loan']

const EMPTY_FORM = {
  name: '',
  institution: '',
  type: 'bank',
  openingBalance: null,
  currency: 'INR',
}

function AccountForm({ initial, onSubmit, onCancel, busy }) {
  const [form, setForm] = useState(initial ?? EMPTY_FORM)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit({
          name: form.name.trim(),
          institution: form.institution.trim(),
          type: form.type,
          openingBalance: form.openingBalance ?? 0,
          currency: form.currency,
        })
      }}
    >
      <div className="form-grid">
        <label className="form-field">
          <span>Name</span>
          <input className="settings-input" value={form.name} onChange={set('name')} required />
        </label>
        <label className="form-field">
          <span>Institution</span>
          <input
            className="settings-input"
            value={form.institution}
            onChange={set('institution')}
            placeholder="e.g. HDFC Bank"
          />
        </label>
        <label className="form-field">
          <span>Type</span>
          <select className="settings-select" value={form.type} onChange={set('type')}>
            {TYPE_ORDER.map((t) => (
              <option key={t} value={t}>
                {TYPE_LABELS[t].replace(/s$/, '')}
              </option>
            ))}
          </select>
        </label>
        <label className="form-field" htmlFor="account-opening-balance">
          <span>Opening balance</span>
          <MoneyInput
            id="account-opening-balance"
            value={form.openingBalance}
            onChange={(paise) => setForm((f) => ({ ...f, openingBalance: paise }))}
          />
        </label>
      </div>
      <div className="form-actions">
        <button type="button" className="settings-btn" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="settings-btn primary" disabled={busy || !form.name.trim()}>
          {initial ? 'Save changes' : 'Add account'}
        </button>
      </div>
    </form>
  )
}

function AccountDrawer({ account, balance, transactions, onClose }) {
  const recent = useMemo(
    () =>
      transactions
        .filter((t) => t.accountId === account.id || t.toAccountId === account.id)
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 10),
    [transactions, account.id],
  )
  return (
    <Drawer isOpen onClose={onClose} title={account.name}>
      <p className="accounts-drawer-meta">
        {TYPE_LABELS[account.type] ?? account.type}
        {account.institution ? ` · ${account.institution}` : ''}
        {account.archived ? ' · Archived' : ''}
      </p>
      <p className="accounts-drawer-balance">
        Balance <MoneyText value={balance} />
      </p>
      <h3>Recent activity</h3>
      {recent.length === 0 && <p className="settings-hint">No transactions yet.</p>}
      <ul className="accounts-activity">
        {recent.map((t) => (
          <li key={t.id}>
            <span>{t.merchant || t.notes || t.type}</span>
            <span>
              <MoneyText value={t.amount} /> · {formatDate(t.date)}
            </span>
          </li>
        ))}
      </ul>
    </Drawer>
  )
}

export default function AccountsPage() {
  useDocumentTitle('Accounts')
  const { data: accounts = [], isLoading, isError, refetch } = useAccounts()
  const { balances } = useAccountBalances()
  const { data: transactions = [] } = useTransactions()
  const createAccount = useCreateAccount()
  const updateAccount = useUpdateAccount()
  const deleteAccount = useDeleteAccount()
  const toast = useToast()

  const [modal, setModal] = useState(null) // null | 'new' | account
  const [viewing, setViewing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const grouped = useMemo(() => {
    const map = new Map()
    for (const type of TYPE_ORDER) map.set(type, [])
    for (const a of accounts) {
      const list = map.get(a.type) ?? []
      list.push(a)
      map.set(a.type, list)
    }
    return [...map.entries()].filter(([, list]) => list.length > 0)
  }, [accounts])

  const submit = (form) => {
    if (modal === 'new') {
      createAccount.mutate(form, {
        onSuccess: () => {
          setModal(null)
          toast({ message: 'Account added', type: 'success' })
        },
      })
    } else {
      updateAccount.mutate(
        { id: modal.id, patch: form },
        {
          onSuccess: () => {
            setModal(null)
            toast({ message: 'Account updated', type: 'success' })
          },
        },
      )
    }
  }

  return (
    <PageContainer>
      <PageHeader
        title="Accounts"
        subtitle="Bank accounts, cash, cards and wallets"
        showSearch={false}
        showAddButton
        addButtonText="Add account"
        onAddClick={() => setModal('new')}
      />

      {isLoading && <p className="settings-hint">Loading accounts…</p>}
      {isError && (
        <div className="accounts-error">
          <p>Couldn't load accounts.</p>
          <button type="button" className="settings-btn" onClick={() => refetch()}>
            Retry
          </button>
        </div>
      )}
      {!isLoading && !isError && accounts.length === 0 && (
        <div className="accounts-empty">
          <p>No accounts yet.</p>
          <button type="button" className="settings-btn primary" onClick={() => setModal('new')}>
            Add your first account
          </button>
        </div>
      )}

      {grouped.map(([type, list]) => (
        <section key={type} className="accounts-group">
          <h2>{TYPE_LABELS[type]}</h2>
          <ul className="accounts-list">
            {list.map((a) => (
              <li key={a.id} className={a.archived ? 'archived' : ''}>
                <button type="button" className="accounts-row" onClick={() => setViewing(a)}>
                  <span className="accounts-name">
                    {a.name}
                    {a.archived && <em className="accounts-archived-tag">Archived</em>}
                  </span>
                  <span className="accounts-meta">{a.institution || TYPE_LABELS[a.type]}</span>
                  <MoneyText value={balances.get(a.id) ?? 0} className="accounts-balance" />
                </button>
                <span className="accounts-row-actions">
                  <button
                    type="button"
                    className="settings-btn"
                    onClick={() => setModal(a)}
                    aria-label={`Edit ${a.name}`}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="settings-btn danger"
                    onClick={() => setDeleting(a)}
                    aria-label={a.archived ? `Delete ${a.name}` : `Archive ${a.name}`}
                  >
                    {a.archived ? 'Delete' : 'Archive'}
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <Modal
        isOpen={modal !== null}
        onClose={() => setModal(null)}
        title={modal === 'new' ? 'Add account' : 'Edit account'}
      >
        {modal && (
          <AccountForm
            key={modal === 'new' ? 'new' : modal.id}
            initial={
              modal === 'new'
                ? EMPTY_FORM
                : {
                    name: modal.name,
                    institution: modal.institution ?? '',
                    type: modal.type,
                    openingBalance: modal.openingBalance,
                    currency: modal.currency,
                  }
            }
            onSubmit={submit}
            onCancel={() => setModal(null)}
            busy={createAccount.isPending || updateAccount.isPending}
          />
        )}
      </Modal>

      {viewing && (
        <AccountDrawer
          account={viewing}
          balance={balances.get(viewing.id) ?? 0}
          transactions={transactions}
          onClose={() => setViewing(null)}
        />
      )}

      <ConfirmDialog
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          deleteAccount.mutate(deleting.id, {
            onSuccess: () => toast({ message: 'Account removed', type: 'success' }),
          })
          setDeleting(null)
        }}
        title={deleting?.archived ? 'Delete account?' : 'Archive account?'}
        message={
          deleting?.archived
            ? `Permanently delete "${deleting?.name}"? This can't be undone.`
            : `Archive "${deleting?.name}"? It will be hidden but its history is kept.`
        }
        confirmLabel={deleting?.archived ? 'Delete' : 'Archive'}
        danger={!!deleting?.archived}
      />
    </PageContainer>
  )
}
