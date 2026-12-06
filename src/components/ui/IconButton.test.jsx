import { render, screen, fireEvent } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import IconButton from './IconButton.jsx'

const Icon = () => <svg data-testid="icon" />

describe('IconButton', () => {
  it('sets aria-label from label prop', () => {
    render(<IconButton icon={Icon} label="Close" />)
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument()
  })

  it('fires onClick', () => {
    const onClick = vi.fn()
    render(<IconButton icon={Icon} label="Close" onClick={onClick} />)
    fireEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
