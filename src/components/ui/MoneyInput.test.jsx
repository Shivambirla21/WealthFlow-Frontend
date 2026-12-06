import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import MoneyInput from './MoneyInput.jsx'
import { renderWithProviders } from '../../test/render.jsx'

const renderWithSettings = (ui) => renderWithProviders(ui)

describe('MoneyInput', () => {
  it('emits integer paise on change', () => {
    const onChange = vi.fn()
    renderWithSettings(<MoneyInput aria-label="Amount" onChange={onChange} />)
    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '1250.50' } })
    expect(onChange).toHaveBeenLastCalledWith(125050)
  })

  it('renders existing paise value as rupees', () => {
    renderWithSettings(<MoneyInput aria-label="Amount" value={25000000} onChange={() => {}} />)
    expect(screen.getByLabelText('Amount')).toHaveValue('2,50,000')
  })
})
