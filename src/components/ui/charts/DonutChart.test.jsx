import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import DonutChart from './DonutChart.jsx'

describe('DonutChart', () => {
  const data = [
    { label: 'Equity', value: 75, color: '#635bff' },
    { label: 'Debt', value: 25, color: '#14b8a6' },
  ]

  it('renders one segment per positive slice with a summary label', () => {
    render(<DonutChart data={data} centerLabel="₹1L" />)
    const chart = screen.getByRole('img')
    expect(chart.getAttribute('aria-label')).toContain('Equity 75%')
    expect(chart.querySelectorAll('circle')).toHaveLength(2)
    expect(screen.getByText('₹1L')).toBeInTheDocument()
  })

  it('renders nothing when total is zero', () => {
    const { container } = render(<DonutChart data={[{ label: 'X', value: 0 }]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
