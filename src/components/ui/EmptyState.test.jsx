import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import EmptyState from './EmptyState.jsx'

describe('EmptyState', () => {
  it('renders title and description', () => {
    render(<EmptyState title="No transactions" description="Add your first one" />)
    expect(screen.getByText('No transactions')).toBeInTheDocument()
    expect(screen.getByText('Add your first one')).toBeInTheDocument()
  })
})
