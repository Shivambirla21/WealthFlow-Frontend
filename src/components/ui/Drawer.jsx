/* eslint-disable jsx-a11y/no-static-element-interactions -- backdrop mousedown is a pointer affordance; Esc and the close button cover keyboard */
import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import clsx from 'clsx'
import IconButton from './IconButton.jsx'

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'

/*
 * Drawer — side panel dialog (right by default). Same a11y contract as Modal.
 * Usage: <Drawer isOpen={open} onClose={close} title="Filters">...</Drawer>
 */
export default function Drawer({ isOpen, onClose, title, children, side = 'right', className }) {
  const panelRef = useRef(null)
  const titleId = useId()
  const restoreRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return undefined
    restoreRef.current = document.activeElement
    const panel = panelRef.current
    const focusables = () => panel?.querySelectorAll(FOCUSABLE) ?? []
    ;(focusables()[0] ?? panel)?.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose?.()
        return
      }
      if (event.key !== 'Tab') return
      const items = [...focusables()]
      if (!items.length) {
        event.preventDefault()
        return
      }
      const firstEl = items[0]
      const lastEl = items[items.length - 1]
      if (event.shiftKey && document.activeElement === firstEl) {
        event.preventDefault()
        lastEl.focus()
      } else if (!event.shiftKey && document.activeElement === lastEl) {
        event.preventDefault()
        firstEl.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown, true)
    return () => {
      document.removeEventListener('keydown', onKeyDown, true)
      restoreRef.current?.focus?.()
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return createPortal(
    <div
      className="fixed inset-0 z-modal flex bg-black/50"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.()
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        className={clsx(
          'flex h-full w-full max-w-sm flex-col border-line bg-surface shadow-primary outline-none',
          side === 'right' ? 'ml-auto border-l' : 'mr-auto border-r',
          className,
        )}
      >
        {title && (
          <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
            <h2 id={titleId} className="text-lg font-semibold text-content">
              {title}
            </h2>
            <IconButton label="Close" onClick={onClose}>
              ×
            </IconButton>
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>,
    document.body,
  )
}
