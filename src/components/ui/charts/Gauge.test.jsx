import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Gauge from './Gauge.jsx'

describe('Gauge', () => {
  it('exposes role=img with percentage summary', () => {
    render(<Gauge value={72} max={100} label="Budget used" />)
    const gauge = screen.getByRole('img')
    expect(gauge).toHaveAttribute('aria-label', 'Budget used: 72%')
  })

  it('clamps values above max', () => {
    render(<Gauge value={150} max={100} />)
    expect(screen.getByRole('img')).toHaveAttribute('aria-label', '100%')
  })
})
