import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

/*
 * useKeyboardShortcuts — global shortcuts (plan 5.7).
 *   g then d / t / b  → dashboard / transactions / budgets
 *   n                 → transactions (new transaction entry point)
 *   /                 → command palette
 *   ?                 → shortcuts dialog
 * Ignored while typing in a field or when a modifier is held.
 */

const G_TARGETS = { d: '/dashboard', t: '/transactions', b: '/budgets' }
const G_TIMEOUT_MS = 1200

function isTyping(target) {
  return Boolean(
    target?.closest?.('input, textarea, select, [contenteditable="true"], [role="textbox"]'),
  )
}

export function useKeyboardShortcuts({ onPalette, onHelp } = {}) {
  const navigate = useNavigate()
  const gAt = useRef(0)
  const handlers = useRef({ onPalette, onHelp })

  useEffect(() => {
    handlers.current = { onPalette, onHelp }
  })

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
      if (isTyping(event.target)) return
      // Don't hijack keys while a dialog/menu is open.
      if (document.querySelector('[role="dialog"], [role="menu"]')) return

      const key = event.key.toLowerCase()

      if (key === 'g') {
        gAt.current = Date.now()
        return
      }

      const sinceG = Date.now() - gAt.current
      gAt.current = 0
      if (sinceG <= G_TIMEOUT_MS && G_TARGETS[key]) {
        event.preventDefault()
        navigate(G_TARGETS[key])
        return
      }

      if (key === 'n') {
        navigate('/transactions')
      } else if (key === '/') {
        event.preventDefault()
        handlers.current.onPalette?.()
      } else if (event.key === '?') {
        handlers.current.onHelp?.()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [navigate])
}
