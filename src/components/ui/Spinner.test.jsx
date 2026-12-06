import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Spinner from './Spinner.jsx'

describe('Spinner', () => {
  it('exposes role=status with label', () => {
    render(<Spinner label="Saving" />)
    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.getByText('Saving')).toBeInTheDocument()
  })
})
