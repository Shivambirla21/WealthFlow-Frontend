/* eslint-disable jsx-a11y/no-static-element-interactions -- backdrop mousedown is a pointer affordance; Esc and the close button cover keyboard */
import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import clsx from 'clsx'
import IconButton from './IconButton.jsx'

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'

/*
 * Modal — accessible dialog: portal, role="dialog", focus trap, Esc,
 * outside click, returns focus to the trigger on close.
 * Usage:
 *   <Modal isOpen={open} onClose={close} title="Add transaction">
 *     ...form...
 *   </Modal>
 */
export default function Modal({ isOpen, onClose, title, children, className }) {
  const panelRef = useRef(null)
  const titleId = useId()
  const restoreRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return undefined
    restoreRef.current = document.activeElement
    const panel = panelRef.current
    const focusables = () => panel?.querySelectorAll(FOCUSABLE) ?? []

    // Focus first focusable (or the panel itself) on open.
    const first = focusables()[0]
    ;(first ?? panel)?.focus()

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
      className="fixed inset-0 z-modal flex items-center justify-center bg-black/50 p-4"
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
          'w-full max-w-lg rounded-card border border-line bg-surface p-6 shadow-primary outline-none',
          className,
        )}
      >
        {title && (
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 id={titleId} className="text-lg font-semibold text-content">
              {title}
            </h2>
            <IconButton label="Close" onClick={onClose} className="-mr-2 -mt-1">
              ×
            </IconButton>
          </div>
        )}
        {children}
      </div>
    </div>,
    document.body,
  )
}
