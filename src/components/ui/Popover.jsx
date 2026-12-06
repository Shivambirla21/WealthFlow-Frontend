import { cloneElement, isValidElement, useEffect, useRef, useState } from 'react'
import clsx from 'clsx'

/*
 * Popover — generic anchored popup toggled by a trigger element.
 * Closes on Escape, outside click, and trigger re-click.
 * Usage:
 *   <Popover trigger={<Button>Filters</Button>}>
 *     <div className="p-3">...</div>
 *   </Popover>
 */
export default function Popover({ trigger, children, className, align = 'left' }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onDocClick = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const triggerEl = isValidElement(trigger) ? trigger : <button type="button">{trigger}</button>
  const triggerProps = {
    'aria-expanded': open,
    'aria-haspopup': 'dialog',
    onClick: (event) => {
      triggerEl.props?.onClick?.(event)
      setOpen((v) => !v)
    },
    onKeyDown: (event) => {
      triggerEl.props?.onKeyDown?.(event)
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        setOpen((v) => !v)
      }
    },
  }

  return (
    <div ref={rootRef} className={clsx('relative inline-block', className)}>
      {cloneElement(triggerEl, triggerProps)}
      {open && (
        <div
          className={clsx(
            'absolute z-modal mt-1 min-w-48 rounded-control border border-line bg-surface p-3 shadow-primary',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          {children}
        </div>
      )}
    </div>
  )
}
