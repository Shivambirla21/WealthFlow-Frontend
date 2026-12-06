import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Checkbox from './Checkbox.jsx'

describe('Checkbox', () => {
  it('labels the input and toggles', () => {
    const onChange = vi.fn()
    render(<Checkbox label="Recurring" onChange={onChange} />)
    const box = screen.getByLabelText('Recurring')
    fireEvent.click(box)
    expect(onChange).toHaveBeenCalled()
  })
})
