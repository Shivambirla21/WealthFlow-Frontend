import { cloneElement, isValidElement, useEffect, useRef, useState } from 'react'
import clsx from 'clsx'

/*
 * Menu — button-triggered dropdown menu, keyboard navigable.
 * Items: [{ label, onSelect, danger?, disabled? }]
 * Usage:
 *   <Menu trigger={<Button>Actions</Button>} items={items} />
 *   or <Menu label="More" items={items} /> for a default trigger.
 */
export default function Menu({ trigger, label = 'Menu', items = [], className }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const itemRefs = useRef([])
  const focusTrigger = () =>
    rootRef.current
      ?.querySelector('button, [role="button"], a[href], input, select, textarea')
      ?.focus()

  useEffect(() => {
    if (!open) return undefined
    const onDocClick = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        focusTrigger()
      }
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKey)
    itemRefs.current[0]?.focus()
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const onMenuKeyDown = (event) => {
    const count = items.length
    if (!count) return
    const current = itemRefs.current.indexOf(document.activeElement)
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      itemRefs.current[(current + 1) % count]?.focus()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      itemRefs.current[(current - 1 + count) % count]?.focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      itemRefs.current[0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      itemRefs.current[count - 1]?.focus()
    } else if (event.key === 'Tab') {
      setOpen(false)
    }
  }

  const triggerEl = trigger ?? (
    <button
      type="button"
      className="rounded-control border border-line bg-surface px-3 py-1.5 text-sm text-content hover:bg-surface-hover"
    >
      {label}
    </button>
  )

  const triggerProps = {
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    onClick: (event) => {
      triggerEl.props?.onClick?.(event)
      setOpen((v) => !v)
    },
    onKeyDown: (event) => {
      triggerEl.props?.onKeyDown?.(event)
      if (event.key === 'ArrowDown' && !open) {
        event.preventDefault()
        setOpen(true)
      }
    },
  }

  return (
    <div ref={rootRef} className={clsx('relative inline-block', className)}>
      {isValidElement(triggerEl) ? cloneElement(triggerEl, triggerProps) : triggerEl}
      {open && (
        <div
          role="menu"
          tabIndex={-1}
          className="absolute right-0 z-modal mt-1 min-w-40 overflow-hidden rounded-control border border-line bg-surface py-1 shadow-primary"
          onKeyDown={onMenuKeyDown}
        >
          {items.map((item, index) => (
            <button
              key={item.label}
              ref={(el) => {
                itemRefs.current[index] = el
              }}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              className={clsx(
                'block w-full px-3 py-2 text-left text-sm text-content hover:bg-surface-hover',
                'disabled:cursor-not-allowed disabled:opacity-50',
                item.danger && 'text-danger-text',
              )}
              onClick={() => {
                setOpen(false)
                item.onSelect?.()
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
