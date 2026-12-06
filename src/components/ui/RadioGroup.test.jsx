import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import RadioGroup from './RadioGroup.jsx'

describe('RadioGroup', () => {
  it('selects an option via onChange', () => {
    const onChange = vi.fn()
    render(
      <RadioGroup
        label="Type"
        value="a"
        onChange={onChange}
        options={[
          { value: 'a', label: 'Option A' },
          { value: 'b', label: 'Option B' },
        ]}
      />,
    )
    expect(screen.getByLabelText('Option A')).toBeChecked()
    fireEvent.click(screen.getByLabelText('Option B'))
    expect(onChange).toHaveBeenCalledWith('b')
  })
})
