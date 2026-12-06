import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ChartTooltip from './ChartTooltip.jsx'

describe('ChartTooltip', () => {
  it('renders title and rows', () => {
    render(
      <ChartTooltip
        title="Jan"
        rows={[{ label: 'Net', value: 84620, color: '#635bff' }]}
        valueFormatter={(v) => `₹${v}`}
      />,
    )
    expect(screen.getByText('Jan')).toBeInTheDocument()
    expect(screen.getByText('₹84620')).toBeInTheDocument()
  })

  it('renders nothing when inactive', () => {
    const { container } = render(
      <ChartTooltip active={false} payload={[{ name: 'A', value: 1 }]} />,
    )
    expect(container).toBeEmptyDOMElement()
  })
})
