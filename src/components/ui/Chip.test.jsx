import { render, screen, fireEvent } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Chip from './Chip.jsx'

describe('Chip', () => {
  it('reflects selected state via aria-pressed', () => {
    render(<Chip selected>Food</Chip>)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
  })

  it('fires onClick', () => {
    const onClick = vi.fn()
    render(<Chip onClick={onClick}>Food</Chip>)
    fireEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
