import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Switch from './Switch.jsx'

describe('Switch', () => {
  it('has role=switch and toggles aria-checked', () => {
    const onChange = vi.fn()
    render(<Switch checked={false} onChange={onChange} label="Alerts" />)
    const sw = screen.getByRole('switch')
    expect(sw).toHaveAttribute('aria-checked', 'false')
    fireEvent.click(sw)
    expect(onChange).toHaveBeenCalledWith(true)
  })
})
