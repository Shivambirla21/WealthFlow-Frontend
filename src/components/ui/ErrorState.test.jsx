import { render, screen, fireEvent } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ErrorState from './ErrorState.jsx'

describe('ErrorState', () => {
  it('shows alert role and retry button calls onRetry', () => {
    const onRetry = vi.fn()
    render(<ErrorState message="Failed to load" onRetry={onRetry} />)
    expect(screen.getByRole('alert')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
