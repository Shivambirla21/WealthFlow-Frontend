import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import clsx from 'clsx'
import { navGroups } from './navConfig.js'
import { useAccounts } from '../../hooks/queries/useAccounts.js'
import { useCategories } from '../../hooks/queries/useCategories.js'
import { useGoals } from '../../hooks/queries/useGoals.js'
import { useTransactions } from '../../hooks/queries/useTransactions.js'
import { formatMoney } from '../../utils/money.js'
import { formatDate } from '../../utils/date.js'

/*
 * CommandPalette — Cmd/Ctrl+K quick search (plan 5.4). Searches pages,
 * transactions, accounts, categories and goals; fully keyboard
 * navigable (combobox pattern: arrows + Enter, Esc closes).
 * Mount once in AppHeader; it owns the global hotkey listener.
 */

const EXTRA_PAGES = [
  { to: '/settings', label: 'Settings' },
  { to: '/help', label: 'Help' },
  { to: '/reports', label: 'Reports' },
]

function collectPages() {
  const pages = []
  for (const group of navGroups) {
    for (const item of group.items) {
      pages.push({ to: item.to, label: item.label, group: group.label })
    }
  }
  for (const p of EXTRA_PAGES) pages.push({ ...p, group: 'App' })
  // de-dupe (Reports already appears under Insights)
  const seen = new Set()
  return pages.filter((p) => !seen.has(p.to) && seen.add(p.to))
}

const TYPE_LABEL = {
  page: 'Page',
  transaction: 'Transaction',
  account: 'Account',
  category: 'Category',
  goal: 'Goal',
}

export default function CommandPalette({ open, onOpenChange }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef(null)
  const listRef = useRef(null)
  const prevFocus = useRef(null)

  const transactionsQuery = useTransactions(undefined, { enabled: open })
  const accountsQuery = useAccounts({ enabled: open })
  const categoriesQuery = useCategories({ enabled: open })
  const goalsQuery = useGoals({ enabled: open })

  // Global hotkey — works on every page while the shell is mounted.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        onOpenChange(!open)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onOpenChange])

  const results = useMemo(() => {
    if (!open) return []
    const q = query.trim().toLowerCase()
    const match = (...fields) =>
      !q || fields.some((f) => typeof f === 'string' && f.toLowerCase().includes(q))

    const out = []
    for (const p of collectPages()) {
      if (match(p.label, p.group, p.to)) {
        out.push({ id: `page:${p.to}`, type: 'page', label: p.label, hint: p.group, to: p.to })
      }
    }
    for (const t of (transactionsQuery.data ?? []).slice(0, 200)) {
      const label = t.merchant || t.notes || `${t.type} transaction`
      if (match(label, t.notes, t.merchant)) {
        out.push({
          id: `txn:${t.id}`,
          type: 'transaction',
          label,
          hint: `${formatMoney(t.amount)} · ${formatDate(t.date)}`,
          to: '/transactions',
        })
      }
    }
    for (const a of accountsQuery.data ?? []) {
      if (!a.archived && match(a.name, a.institution)) {
        out.push({
          id: `acct:${a.id}`,
          type: 'account',
          label: a.name,
          hint: a.institution || a.type,
          to: '/accounts',
        })
      }
    }
    for (const c of categoriesQuery.data ?? []) {
      if (!c.archived && match(c.name, c.kind)) {
        out.push({
          id: `cat:${c.id}`,
          type: 'category',
          label: c.name,
          hint: c.kind,
          to: '/transactions',
        })
      }
    }
    for (const g of goalsQuery.data ?? []) {
      if (match(g.name)) {
        out.push({
          id: `goal:${g.id}`,
          type: 'goal',
          label: g.name,
          hint: 'Goal',
          to: '/goals',
        })
      }
    }
    return out.slice(0, 50)
  }, [
    open,
    query,
    transactionsQuery.data,
    accountsQuery.data,
    categoriesQuery.data,
    goalsQuery.data,
  ])

  // Reset state each time the palette opens (render-time adjustment).
  const [prevOpen, setPrevOpen] = useState(open)
  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open) {
      setQuery('')
      setActiveIndex(0)
    }
  }

  // Focus management is a DOM side-effect — fine inside an effect.
  useEffect(() => {
    if (open) {
      prevFocus.current = document.activeElement
      requestAnimationFrame(() => inputRef.current?.focus())
    } else {
      prevFocus.current?.focus?.()
    }
  }, [open])

  // Reset the highlighted option when the query changes.
  const [prevQuery, setPrevQuery] = useState(query)
  if (query !== prevQuery) {
    setPrevQuery(query)
    setActiveIndex(0)
  }

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView?.({ block: 'nearest' })
  }, [activeIndex])

  const choose = (item) => {
    if (!item) return
    onOpenChange(false)
    navigate(item.to)
  }

  const onInputKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      choose(results[activeIndex])
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onOpenChange(false)
    }
  }

  if (!open) return null

  let lastType = null

  return (
    <div
      className="palette-overlay"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false)
      }}
    >
      <div className="palette" role="dialog" aria-modal="true" aria-label="Command palette">
        <input
          ref={inputRef}
          className="palette-input"
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={results[activeIndex] ? `palette-opt-${activeIndex}` : undefined}
          placeholder="Search pages, transactions, accounts, goals…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onInputKeyDown}
        />
        <ul className="palette-list" role="listbox" id="palette-list" ref={listRef}>
          {results.length === 0 && <li className="palette-empty">No results</li>}
          {results.map((item, i) => {
            const header =
              item.type !== lastType ? (
                <li className="palette-group" key={`g-${item.type}`} aria-hidden="true">
                  {TYPE_LABEL[item.type]}
                </li>
              ) : null
            lastType = item.type
            return (
              <li key={item.id} role="presentation">
                {header}
                <button
                  type="button"
                  id={`palette-opt-${i}`}
                  data-index={i}
                  role="option"
                  aria-selected={i === activeIndex}
                  className={clsx('palette-option', i === activeIndex && 'active')}
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() => choose(item)}
                >
                  <span className="palette-option-label">{item.label}</span>
                  {item.hint && <span className="palette-option-hint">{item.hint}</span>}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <style>{`
        .palette-overlay {
          position: fixed;
          inset: 0;
          z-index: var(--z-modal);
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding-top: 12vh;
        }
        .palette {
          width: min(560px, calc(100vw - 32px));
          max-height: 60vh;
          display: flex;
          flex-direction: column;
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: 14px;
          box-shadow: 0 24px 64px rgba(0, 0, 0, 0.4);
          overflow: hidden;
        }
        .palette-input {
          width: 100%;
          padding: 14px 16px;
          border: none;
          border-bottom: 1px solid var(--color-border);
          background: transparent;
          color: var(--color-text);
          font: inherit;
          font-size: 15px;
          outline: none;
        }
        .palette-list {
          list-style: none;
          margin: 0;
          padding: 6px;
          overflow-y: auto;
        }
        .palette-group {
          padding: 8px 10px 4px;
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--color-text-muted);
        }
        .palette-option {
          display: flex;
          justify-content: space-between;
          gap: 12px;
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
        .palette-option.active {
          background: var(--color-primary-muted);
        }
        .palette-option-label {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .palette-option-hint {
          flex-shrink: 0;
          color: var(--color-text-muted);
          font-size: 12px;
        }
        .palette-empty {
          padding: 16px;
          text-align: center;
          color: var(--color-text-muted);
        }
      `}</style>
    </div>
  )
}
