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
    </div>
  )
}
