import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import StatCard from './StatCard.jsx'

describe('StatCard', () => {
  it('renders label, value and change', () => {
    render(<StatCard label="Net Worth" value="₹84,620" change={8.4} />)
    expect(screen.getByText('Net Worth')).toBeInTheDocument()
    expect(screen.getByText('₹84,620')).toBeInTheDocument()
    expect(screen.getByText(/8.4%/)).toHaveClass('text-success-text')
  })
})
