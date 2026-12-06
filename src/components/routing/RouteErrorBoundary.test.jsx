import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import RouteErrorBoundary from './RouteErrorBoundary.jsx'

function Bomb({ shouldThrow }) {
  if (shouldThrow) throw new Error('boom')
  return <div>fine</div>
}

describe('RouteErrorBoundary', () => {
  it('renders children when there is no error', () => {
    render(
      <RouteErrorBoundary>
        <Bomb shouldThrow={false} />
      </RouteErrorBoundary>,
    )
    expect(screen.getByText('fine')).toBeInTheDocument()
  })

  it('shows fallback UI with retry when a child throws', () => {
    // Suppress the expected error log.
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <RouteErrorBoundary>
        <Bomb shouldThrow />
      </RouteErrorBoundary>,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong')
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    spy.mockRestore()
  })
})
