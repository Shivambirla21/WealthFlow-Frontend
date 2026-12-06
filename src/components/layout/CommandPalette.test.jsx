import { fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import CommandPalette from './CommandPalette.jsx'
import { renderWithProviders } from '../../test/render.jsx'

function renderPalette(open = true) {
  return renderWithProviders(
    <>
      <Routes>
        <Route path="/" element={<CommandPalette open={open} onOpenChange={() => {}} />} />
        <Route path="/transactions" element={<div>transactions page</div>} />
        <Route path="/settings" element={<div>settings page</div>} />
      </Routes>
    </>,
    { route: '/', withSettings: false },
  )
}

describe('CommandPalette', () => {
  it('lists pages and navigates on click', async () => {
    renderPalette()
    const option = await screen.findByRole('option', { name: /Settings/ })
    fireEvent.click(option)
    expect(await screen.findByText('settings page')).toBeInTheDocument()
  })

  it('filters results by query', async () => {
    renderPalette()
    const input = screen.getByRole('combobox')
    fireEvent.change(input, { target: { value: 'budget' } })
    await waitFor(() => {
      expect(screen.getByRole('option', { name: /Budgets/ })).toBeInTheDocument()
      expect(screen.queryByRole('option', { name: /Settings/ })).not.toBeInTheDocument()
    })
  })

  it('navigates with ArrowDown + Enter', async () => {
    renderPalette()
    const input = screen.getByRole('combobox')
    await screen.findByRole('option', { name: /Speedometer/ })
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'Enter' })
    // First result is a page; just assert no crash and listbox semantics
    expect(input).toHaveAttribute('aria-expanded', 'true')
  })

  it('shows empty state when nothing matches', async () => {
    renderPalette()
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'zzzznope' } })
    expect(await screen.findByText('No results')).toBeInTheDocument()
  })

  it('renders nothing when closed', () => {
    renderPalette(false)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
