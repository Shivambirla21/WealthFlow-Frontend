import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Sparkline from './Sparkline.jsx'

describe('Sparkline', () => {
  it('renders a polyline through all data points', () => {
    const { container } = render(<Sparkline data={[1, 5, 2, 8]} />)
    const polyline = container.querySelector('polyline')
    expect(polyline).toBeInTheDocument()
    expect(polyline.getAttribute('points').split(' ')).toHaveLength(4)
  })

  it('renders nothing for empty data', () => {
    const { container } = render(<Sparkline data={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
