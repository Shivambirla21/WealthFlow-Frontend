import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Tabs from './Tabs.jsx'

const tabs = [
  { id: 'a', label: 'Alpha' },
  { id: 'b', label: 'Beta' },
]

describe('Tabs', () => {
  it('marks active tab and fires onChange', () => {
    const onChange = vi.fn()
    render(<Tabs tabs={tabs} active="a" onChange={onChange} />)
    const tabA = screen.getByRole('tab', { name: 'Alpha' })
    expect(tabA).toHaveAttribute('aria-selected', 'true')
    fireEvent.click(screen.getByRole('tab', { name: 'Beta' }))
    expect(onChange).toHaveBeenCalledWith('b')
  })

  it('arrow keys move between tabs', () => {
    const onChange = vi.fn()
    render(<Tabs tabs={tabs} active="a" onChange={onChange} />)
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Alpha' }), { key: 'ArrowRight' })
    expect(onChange).toHaveBeenCalledWith('b')
  })
})
