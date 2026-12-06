import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Textarea from './Textarea.jsx'

describe('Textarea', () => {
  it('forwards change events', () => {
    const onChange = vi.fn()
    render(<Textarea aria-label="Notes" onChange={onChange} />)
    fireEvent.change(screen.getByLabelText('Notes'), { target: { value: 'hello' } })
    expect(onChange).toHaveBeenCalled()
  })
})
