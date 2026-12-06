import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Input from './Input.jsx'

describe('Input', () => {
  it('forwards value and onChange', () => {
    const onChange = vi.fn()
    render(<Input aria-label="Name" onChange={onChange} />)
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Rent' } })
    expect(onChange).toHaveBeenCalled()
  })
})
