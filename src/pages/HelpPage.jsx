import { Link } from 'react-router-dom'
import PageContainer from '../components/layout/PageContainer.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'

const FAQ = [
  {
    q: 'Where is my data stored?',
    a: 'Everything lives in your browser’s local storage on this device. There is no cloud account in this version — export a backup regularly from Settings → Data and Privacy.',
  },
  {
    q: 'How do balances stay correct?',
    a: 'Account balances are always derived: opening balance plus every transaction. Transfers move money between two accounts and never count as income or expense.',
  },
  {
    q: 'Can I split a transaction?',
    a: 'Yes — when adding or editing a transaction, tick “Split across categories” and enter each part. The parts must add up to the total.',
  },
  {
    q: 'How do recurring payments work?',
    a: 'Add a recurring item with its billing cycle and due date. “Mark paid” records a real transaction and advances the next due date automatically.',
  },
  {
    q: 'What does the health score mean?',
    a: 'It combines six weighted dimensions — savings, spending discipline, debt, emergency fund, investments and goals — into a 0–100 score. Missing data is ignored rather than penalised.',
  },
  {
    q: 'Is my data private?',
    a: 'Yes. Nothing leaves this device unless you explicitly export a backup file. There are no analytics or tracking calls.',
  },
]

const SHORTCUTS = [
  ['g then d', 'Go to Dashboard'],
  ['g then t', 'Go to Transactions'],
  ['g then b', 'Go to Budgets'],
  ['n', 'Go to Transactions (add)'],
  ['/', 'Open command palette'],
  ['?', 'Show this shortcuts list'],
  ['Esc', 'Close dialogs and menus'],
]

export default function HelpPage() {
  useDocumentTitle('Help')
  return (
    <PageContainer>
      <PageHeader
        title="Help"
        subtitle="Answers, shortcuts and privacy"
        showSearch={false}
        showAddButton={false}
      />

      <section className="help-section">
        <h2>Frequently asked questions</h2>
        <div className="help-faq">
          {FAQ.map((item) => (
            <details key={item.q} className="help-faq-item">
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="help-section">
        <h2>Keyboard shortcuts</h2>
        <table className="help-table">
          <tbody>
            {SHORTCUTS.map(([keys, desc]) => (
              <tr key={keys}>
                <td>
                  <kbd>{keys}</kbd>
                </td>
                <td>{desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="help-section">
        <h2>Your privacy</h2>
        <p>
          WealthFlow Phase 1 is a local-first app: all data is stored in your browser's local
          storage and never transmitted anywhere. Deleting the app data or using “Reset” in Settings
          removes everything permanently. To move data to another device, use{' '}
          <Link to="/settings">Settings → Export data</Link> and import it there.
        </p>
      </section>

      <style>{`
        .help-section { margin-top: 24px; max-width: 720px; }
        .help-section h2 { font-size: 16px; margin: 0 0 12px; }
        .help-section p { color: var(--color-text-muted); font-size: 14px; line-height: 1.6; }
        .help-faq { display: flex; flex-direction: column; gap: 8px; }
        .help-faq-item { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 10px; padding: 12px 16px; }
        .help-faq-item summary { font-weight: 600; cursor: pointer; font-size: 14px; }
        .help-faq-item p { margin: 10px 0 0; font-size: 13px; }
        .help-table { width: 100%; border-collapse: collapse; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; overflow: hidden; }
        .help-table td { padding: 10px 14px; border-bottom: 1px solid var(--color-border); font-size: 14px; }
        .help-table tr:last-child td { border-bottom: none; }
        .help-table kbd { background: var(--color-surface-hover); border: 1px solid var(--color-border); border-radius: 6px; padding: 2px 8px; font-family: inherit; font-size: 12px; font-weight: 700; }
        .help-section a { color: var(--color-primary); }
      `}</style>
    </PageContainer>
  )
}
