import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Field from './Field.jsx'
import Input from './Input.jsx'

describe('Field', () => {
  it('links label to control via htmlFor', () => {
    render(
      <Field label="Amount">
        <Input />
      </Field>,
    )
    const input = screen.getByLabelText('Amount')
    expect(input).toBeInTheDocument()
    expect(input.id).toBeTruthy()
  })

  it('shows error with role=alert and marks control invalid', () => {
    render(
      <Field label="Amount" error="Required">
        <Input />
      </Field>,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Required')
    expect(screen.getByLabelText('Amount')).toHaveAttribute('aria-invalid', 'true')
  })
})
