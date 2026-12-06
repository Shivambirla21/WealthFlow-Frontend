import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ProgressBar from './ProgressBar.jsx'

describe('ProgressBar', () => {
  it('exposes progressbar semantics and value text', () => {
    render(<ProgressBar value={72} max={100} label="Budget used" />)
    const bar = screen.getByRole('progressbar')
    expect(bar).toHaveAttribute('aria-valuenow', '72')
    expect(screen.getByText('72/100')).toBeInTheDocument()
  })
})
