import { act, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { useKeyboardShortcuts } from './useKeyboardShortcuts.js'

function Probe() {
  const { pathname } = useLocation()
  return <div data-testid="loc">{pathname}</div>
}

function Harness({ onPalette, onHelp }) {
  useKeyboardShortcuts({ onPalette, onHelp })
  return <Probe />
}

function renderShortcuts(route = '/dashboard', handlers = {}) {
  render(
    <MemoryRouter initialEntries={[route]}>
      <Harness {...handlers} />
    </MemoryRouter>,
  )
}

function path() {
  return screen.getByTestId('loc').textContent
}

function press(key, opts = {}) {
  act(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...opts }))
  })
}

describe('useKeyboardShortcuts', () => {
  it('g then t navigates to transactions', () => {
    renderShortcuts()
    press('g')
    press('t')
    expect(path()).toBe('/transactions')
  })

  it('g then d and g then b navigate correctly', () => {
    renderShortcuts()
    press('g')
    press('d')
    expect(path()).toBe('/dashboard')
    press('g')
    press('b')
    expect(path()).toBe('/budgets')
  })

  it('n navigates to transactions', () => {
    renderShortcuts('/dashboard')
    press('n')
    expect(path()).toBe('/transactions')
  })

  it('/ calls onPalette and ? calls onHelp', () => {
    const onPalette = vi.fn()
    const onHelp = vi.fn()
    renderShortcuts('/dashboard', { onPalette, onHelp })
    press('/')
    press('?')
    expect(onPalette).toHaveBeenCalledTimes(1)
    expect(onHelp).toHaveBeenCalledTimes(1)
  })

  it('ignores keys while typing in a field', () => {
    renderShortcuts()
    const input = document.createElement('input')
    document.body.appendChild(input)
    act(() => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'n', bubbles: true }))
    })
    expect(path()).toBe('/dashboard')
    input.remove()
  })

  it('ignores shortcuts while a dialog is open', () => {
    const onPalette = vi.fn()
    renderShortcuts('/dashboard', { onPalette })
    const dialog = document.createElement('div')
    dialog.setAttribute('role', 'dialog')
    document.body.appendChild(dialog)
    press('/')
    expect(onPalette).not.toHaveBeenCalled()
    dialog.remove()
  })

  it('ignores modified keys', () => {
    renderShortcuts()
    press('n', { ctrlKey: true })
    press('t', { metaKey: true })
    expect(path()).toBe('/dashboard')
  })
})
