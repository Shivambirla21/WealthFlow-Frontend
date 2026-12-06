import { useRef } from 'react'
import clsx from 'clsx'

/*
 * Tabs — tablist with roving tabindex and arrow-key navigation.
 * Usage:
 *   <Tabs tabs={[{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }]}
 *     active={tab} onChange={setTab} />
 */
export default function Tabs({ tabs = [], active, onChange, className }) {
  const listRef = useRef(null)

  const move = (fromIndex, direction) => {
    const next = (fromIndex + direction + tabs.length) % tabs.length
    onChange?.(tabs[next].id)
    listRef.current?.querySelectorAll('[role="tab"]')[next]?.focus()
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      className={clsx(
        'inline-flex gap-1 rounded-control border border-line bg-surface p-1',
        className,
      )}
    >
      {tabs.map((tab, index) => {
        const selected = tab.id === active
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            className={clsx(
              'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
              selected
                ? 'bg-primary-soft text-primary-text'
                : 'text-content-muted hover:text-content',
            )}
            onClick={() => onChange?.(tab.id)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowRight') move(index, 1)
              if (event.key === 'ArrowLeft') move(index, -1)
              if (event.key === 'Home') {
                onChange?.(tabs[0].id)
                listRef.current?.querySelectorAll('[role="tab"]')[0]?.focus()
              }
              if (event.key === 'End') {
                onChange?.(tabs[tabs.length - 1].id)
                listRef.current?.querySelectorAll('[role="tab"]')[tabs.length - 1]?.focus()
              }
            }}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
