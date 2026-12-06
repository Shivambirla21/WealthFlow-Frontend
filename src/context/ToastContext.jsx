import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ToastContext } from './toast-context.js'

let nextToastId = 1

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef(new Map())

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
    const timer = timers.current.get(id)
    if (timer) {
      window.clearTimeout(timer)
      timers.current.delete(id)
    }
  }, [])

  const pause = useCallback((id) => {
    const timer = timers.current.get(id)
    if (timer) {
      window.clearTimeout(timer)
      timers.current.delete(id)
    }
  }, [])

  const resume = useCallback(
    (id, duration) => {
      const timer = window.setTimeout(() => dismiss(id), duration)
      timers.current.set(id, timer)
    },
    [dismiss],
  )

  const toast = useCallback(
    ({ message, type = 'info', action, duration = 4000 }) => {
      const id = nextToastId++
      setToasts((current) => [...current.slice(-4), { id, message, type, action }])
      resume(id, duration)
      return id
    },
    [resume],
  )

  useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach((timer) => window.clearTimeout(timer))
      pending.clear()
    }
  }, [])

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite" aria-atomic="false">
        {toasts.map((item) => (
          <div
            key={item.id}
            className={`toast toast-${item.type}`}
            role="status"
            onMouseEnter={() => pause(item.id)}
            onMouseLeave={() => resume(item.id, 4000)}
          >
            <span>{item.message}</span>
            {item.action && (
              <button
                type="button"
                className="toast-action"
                onClick={() => {
                  item.action.onClick?.()
                  dismiss(item.id)
                }}
              >
                {item.action.label}
              </button>
            )}
            <button
              type="button"
              className="toast-close"
              aria-label="Dismiss notification"
              onClick={() => dismiss(item.id)}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <style>{`
        .toast-stack {
          position: fixed;
          right: 24px;
          bottom: 24px;
          z-index: var(--z-toast, 60);
          display: flex;
          flex-direction: column;
          gap: 10px;
          max-width: 360px;
        }
        .toast {
          display: flex;
          align-items: center;
          gap: 12px;
          background: var(--surface);
          border: 1px solid var(--border);
          border-left: 3px solid var(--primary);
          border-radius: 12px;
          padding: 12px 14px;
          color: var(--text);
          font-size: 13.5px;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.28);
          animation: toast-in 0.18s ease-out;
        }
        .toast-success { border-left-color: var(--success); }
        .toast-warning { border-left-color: var(--warning); }
        .toast-error { border-left-color: var(--danger); }
        @keyframes toast-in {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .toast-action {
          border: 0;
          background: transparent;
          color: var(--primary-bright);
          font-weight: 600;
          font-size: 13px;
          cursor: pointer;
          padding: 2px 4px;
          font-family: inherit;
        }
        .toast-close {
          border: 0;
          background: transparent;
          color: var(--text-muted);
          font-size: 16px;
          cursor: pointer;
          padding: 0 2px;
          line-height: 1;
        }
        @media (prefers-reduced-motion: reduce) {
          .toast { animation: none; }
        }
        @media (max-width: 520px) {
          .toast-stack { left: 16px; right: 16px; max-width: none; }
        }
      `}</style>
    </ToastContext.Provider>
  )
}
