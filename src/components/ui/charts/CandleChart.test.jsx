import { render } from '@testing-library/react'
import { beforeAll, describe, expect, it } from 'vitest'
import CandleChart from './CandleChart.jsx'

class MockResizeObserver {
  constructor(callback) {
    this.callback = callback
  }
  observe() {
    this.callback([{ contentRect: { width: 400 } }], this)
  }
  unobserve() {}
  disconnect() {}
}

beforeAll(() => {
  globalThis.ResizeObserver = MockResizeObserver
})

const candles = [
  { date: 'd1', open: 100, high: 110, low: 95, close: 108, label: '1' },
  { date: 'd2', open: 108, high: 115, low: 100, close: 102, label: '2' },
  { date: 'd3', open: 102, high: 120, low: 101, close: 118, label: '3' },
]

describe('CandleChart', () => {
  it('renders a candle body and wick per candle', () => {
    const { container } = render(<CandleChart candles={candles} />)
    expect(container.querySelectorAll('rect')).toHaveLength(candles.length)
    expect(container.querySelectorAll('line')).toHaveLength(candles.length + 5) // wicks + grid
  })

  it('renders an empty container without candles', () => {
    const { container } = render(<CandleChart candles={[]} />)
    expect(container.querySelector('svg')).not.toBeInTheDocument()
  })
})
