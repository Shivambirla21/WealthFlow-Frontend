import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell } from 'lucide-react'
import clsx from 'clsx'
import IconButton from '../ui/IconButton.jsx'
import { useNotificationFeed } from '../../hooks/useNotificationFeed.js'
import { useMarkNotification } from '../../hooks/queries/useNotifications.js'

const SEVERITY_ICON = { danger: '▲', warning: '●', info: 'ℹ', success: '✓' }

/*
 * NotificationBell — unread badge + dropdown feed (plan 5.4). The feed
 * is derived (domain/notifications.js); read/dismiss state persists via
 * notificationState records. Clicking an item marks it read and follows
 * its action route when present.
 */
export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const navigate = useNavigate()
  const { items, unreadCount } = useNotificationFeed()
  const mark = useMarkNotification()

  useEffect(() => {
    if (!open) return undefined
    const onDocClick = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const openItem = (n) => {
    if (!n.read) mark.mutate({ id: n.id, patch: { read: true } })
    setOpen(false)
    if (n.action?.to) navigate(n.action.to)
  }

  const markAll = () => {
    for (const n of items.filter((x) => !x.read)) {
      mark.mutate({ id: n.id, patch: { read: true } })
    }
  }

  return (
    <div className="notif-bell" ref={rootRef}>
      <IconButton
        icon={Bell}
        label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="notif-bell-btn"
      />
      {unreadCount > 0 && (
        <span className="notif-badge" aria-hidden="true">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
      {open && (
        <div className="notif-panel" role="dialog" aria-label="Notifications">
          <div className="notif-panel-head">
            <strong>Notifications</strong>
            {unreadCount > 0 && (
              <button type="button" className="notif-mark-all" onClick={markAll}>
                Mark all read
              </button>
            )}
          </div>
          <div className="notif-panel-foot">
            <Link to="/notifications" onClick={() => setOpen(false)}>
              View all notifications
            </Link>
          </div>
          <ul className="notif-list">
            {items.length === 0 && <li className="notif-empty">You're all caught up</li>}
            {items.slice(0, 20).map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  className={clsx('notif-item', n.severity, !n.read && 'unread')}
                  onClick={() => openItem(n)}
                >
                  <span className="notif-severity" aria-hidden="true">
                    {SEVERITY_ICON[n.severity] ?? '•'}
                  </span>
                  <span className="notif-body">
                    <span className="notif-title">{n.title}</span>
                    {n.body && <span className="notif-text">{n.body}</span>}
                  </span>
                  {!n.read && <span className="notif-dot" aria-label="Unread" />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <style>{`
        .notif-bell {
          position: relative;
          display: inline-flex;
        }
        .notif-bell-btn {
          position: relative;
        }
        .notif-badge {
          position: absolute;
          top: 4px;
          right: 4px;
          min-width: 16px;
          height: 16px;
          padding: 0 4px;
          border-radius: 999px;
          background: var(--color-danger);
          color: #fff;
          font-size: 10px;
          font-weight: 700;
          line-height: 16px;
          text-align: center;
          pointer-events: none;
        }
        .notif-panel-foot {
          padding: 8px 12px;
          border-top: 1px solid var(--color-border);
          text-align: center;
        }
        .notif-panel-foot a {
          font-size: 12px;
          font-weight: 600;
          color: var(--color-primary);
          text-decoration: none;
        }
        .notif-panel {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          width: min(340px, calc(100vw - 32px));
          max-height: 420px;
          display: flex;
          flex-direction: column;
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: 12px;
          box-shadow: 0 16px 48px rgba(0, 0, 0, 0.35);
          z-index: var(--z-dropdown, 40);
          overflow: hidden;
        }
        .notif-panel-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 14px;
          border-bottom: 1px solid var(--color-border);
        }
        .notif-mark-all {
          border: none;
          background: none;
          color: var(--color-primary-text);
          font: inherit;
          font-size: 12px;
          cursor: pointer;
          padding: 2px 4px;
        }
        .notif-list {
          list-style: none;
          margin: 0;
          padding: 4px;
          overflow-y: auto;
        }
        .notif-item {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          width: 100%;
          padding: 8px 10px;
          border: none;
          border-radius: 8px;
          background: transparent;
          color: var(--color-text);
          font: inherit;
          text-align: left;
          cursor: pointer;
        }
        .notif-item:hover {
          background: var(--color-surface-hover);
        }
        .notif-item.unread {
          background: var(--color-primary-muted);
        }
        .notif-severity {
          flex-shrink: 0;
          width: 16px;
          text-align: center;
          font-size: 11px;
        }
        .notif-item.danger .notif-severity { color: var(--color-danger-text); }
        .notif-item.warning .notif-severity { color: var(--color-warning-text); }
        .notif-item.info .notif-severity { color: var(--color-primary-text); }
        .notif-item.success .notif-severity { color: var(--color-success-text); }
        .notif-body {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .notif-title {
          font-weight: 600;
          font-size: 13px;
        }
        .notif-text {
          font-size: 12px;
          color: var(--color-text-muted);
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: display: -webkit-box;
        }
        .notif-dot {
          flex-shrink: 0;
          width: 8px;
          height: 8px;
          margin-top: 5px;
          border-radius: 50%;
          background: var(--color-primary);
        }
        .notif-empty {
          padding: 20px;
          text-align: center;
          color: var(--color-text-muted);
          font-size: 13px;
        }
      `}</style>
    </div>
  )
}
