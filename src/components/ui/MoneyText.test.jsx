import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import MoneyText from './MoneyText.jsx'
import SettingsProvider from '../../context/SettingsContext.jsx'

const renderWithSettings = (ui) => render(<SettingsProvider>{ui}</SettingsProvider>)

describe('MoneyText', () => {
  it('shows down arrow and danger colour for negative paise', () => {
    renderWithSettings(<MoneyText value={-125000} />)
    const el = screen.getByText(/1,250/)
    expect(el).toHaveClass('text-danger-text')
    expect(el.textContent).toContain('▼')
    expect(el.textContent).toContain('−')
  })

  it('shows up arrow for positive paise', () => {
    renderWithSettings(<MoneyText value={50000} signed />)
    const el = screen.getByText(/500/)
    expect(el).toHaveClass('text-success-text')
    expect(el.textContent).toContain('+')
  })
})
