import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import PageContainer from '../components/layout/PageContainer.jsx'
import PageHeader from '../components/layout/PageHeader.jsx'
import { useNotificationFeed } from '../hooks/useNotificationFeed.js'
import { useMarkNotification } from '../hooks/queries/useNotifications.js'
import { formatDate } from '../utils/date.js'
import { useDocumentTitle } from '@/hooks/useDocumentTitle.js'
import { useToast } from '../hooks/useToast.js'

const SEVERITY_ICON = { danger: '🔴', warning: '🟠', info: '🔵', success: '🟢' }
const TYPE_LABEL = {
  budget: 'Budget',
  payment: 'Payment',
  goal: 'Goal',
  'large-transaction': 'Large transaction',
  'unusual-spending': 'Unusual spending',
  system: 'System',
}

export default function NotificationsPage() {
  useDocumentTitle('Notifications')
  const { items, isLoading } = useNotificationFeed()
  const mark = useMarkNotification()
  const toast = useToast()
  const [filter, setFilter] = useState('all') // all | unread | severity

  const filtered = useMemo(() => {
    if (filter === 'unread') return items.filter((n) => !n.read)
    if (filter !== 'all') return items.filter((n) => n.severity === filter)
    return items
  }, [items, filter])

  const grouped = useMemo(() => {
    const map = new Map()
    for (const n of filtered) {
      const day = n.date ?? 'Undated'
      if (!map.has(day)) map.set(day, [])
      map.get(day).push(n)
    }
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]))
  }, [filtered])

  const markRead = (n) => {
    if (!n.read) mark.mutate({ id: n.id, patch: { read: true } })
  }

  const dismiss = (n) => {
    mark.mutate({ id: n.id, patch: { dismissed: true } })
    toast({
      message: 'Notification dismissed',
      type: 'info',
      action: {
        label: 'Undo',
        onClick: () => mark.mutate({ id: n.id, patch: { dismissed: false } }),
      },
    })
  }

  const markAll = () => {
    for (const n of items.filter((x) => !x.read)) {
      mark.mutate({ id: n.id, patch: { read: true } })
    }
  }

  return (
    <PageContainer>
      <PageHeader
        title="Notifications"
        subtitle="Budgets, payments, goals and unusual activity"
        showSearch={false}
        showAddButton={false}
        additionalActions={
          <button type="button" className="settings-btn" onClick={markAll}>
            Mark all read
          </button>
        }
      />

      <div className="ntf-filters">
        {['all', 'unread', 'danger', 'warning', 'info', 'success'].map((f) => (
          <button
            key={f}
            type="button"
            className={`cf-chip${filter === f ? ' active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? 'All' : f === 'unread' ? 'Unread' : f[0].toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {isLoading && <p className="settings-hint">Loading notifications…</p>}
      {!isLoading && filtered.length === 0 && (
        <p className="settings-hint">Nothing here — you're all caught up.</p>
      )}

      {grouped.map(([day, list]) => (
        <section key={day} className="ntf-day">
          <h2>{day === 'Undated' ? day : formatDate(day)}</h2>
          <ul className="ntf-list">
            {list.map((n) => (
              <li key={n.id} className={`ntf-item sev-${n.severity} ${n.read ? '' : 'unread'}`}>
                <span className="ntf-icon" aria-hidden="true">
                  {SEVERITY_ICON[n.severity] ?? '•'}
                </span>
                <div className="ntf-body">
                  <strong>{n.title}</strong>
                  {n.body && <p>{n.body}</p>}
                  <em>
                    {TYPE_LABEL[n.type] ?? n.type}
                    {n.metric ? ` · ${n.metric}` : ''}
                  </em>
                </div>
                <span className="ntf-actions">
                  {n.action?.to && (
                    <Link to={n.action.to} className="settings-btn" onClick={() => markRead(n)}>
                      {n.action.label}
                    </Link>
                  )}
                  <button
                    type="button"
                    className="settings-btn"
                    onClick={() => dismiss(n)}
                    aria-label={`Dismiss ${n.title}`}
                  >
                    Dismiss
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <style>{`
        .ntf-filters { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 18px; }
        .cf-chip { padding: 6px 14px; border: 1px solid var(--color-border); background: var(--color-surface); color: var(--color-text-muted); border-radius: 999px; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
        .cf-chip.active { background: var(--color-primary); border-color: var(--color-primary); color: #fff; }
        .ntf-day { margin-top: 18px; }
        .ntf-day h2 { font-size: 13px; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.05em; margin: 0 0 8px; }
        .ntf-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
        .ntf-item { display: flex; gap: 12px; align-items: flex-start; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 12px; padding: 12px 14px; }
        .ntf-item.unread { border-left: 3px solid var(--color-primary); }
        .ntf-item.sev-danger.unread { border-left-color: var(--color-danger); }
        .ntf-item.sev-warning.unread { border-left-color: var(--color-warning); }
        .ntf-icon { font-size: 16px; flex: none; margin-top: 2px; }
        .ntf-body { flex: 1; min-width: 0; }
        .ntf-body p { margin: 4px 0; font-size: 13px; color: var(--color-text-muted); }
        .ntf-body em { font-style: normal; font-size: 11px; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.04em; }
        .ntf-actions { display: flex; gap: 6px; flex: none; }
      `}</style>
    </PageContainer>
  )
}
