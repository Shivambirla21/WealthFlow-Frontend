import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Select from './Select.jsx'

describe('Select', () => {
  it('renders options and fires onChange', () => {
    const onChange = vi.fn()
    render(
      <Select aria-label="Category" onChange={onChange}>
        <option value="food">Food</option>
        <option value="rent">Rent</option>
      </Select>,
    )
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'rent' } })
    expect(onChange).toHaveBeenCalled()
  })
})
