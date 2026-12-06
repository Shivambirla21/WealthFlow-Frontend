import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Legend from './Legend.jsx'

describe('Legend', () => {
  it('renders legend items', () => {
    render(
      <Legend
        items={[
          { label: 'Net worth', color: '#635bff' },
          { label: 'Assets', color: '#10b981' },
        ]}
      />,
    )
    expect(screen.getByText('Net worth')).toBeInTheDocument()
    expect(screen.getByText('Assets')).toBeInTheDocument()
  })
})
