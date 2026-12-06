import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import DateInput from './DateInput.jsx'

describe('DateInput', () => {
  it('renders a date input', () => {
    render(<DateInput aria-label="Due date" />)
    expect(screen.getByLabelText('Due date')).toHaveAttribute('type', 'date')
  })
})
