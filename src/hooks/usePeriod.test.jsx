import { renderHook, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { usePeriod } from './usePeriod.js'

function wrapper(initial) {
  return ({ children }) => <MemoryRouter initialEntries={[initial]}>{children}</MemoryRouter>
}

describe('usePeriod', () => {
  it('defaults to this month', () => {
    const { result } = renderHook(() => usePeriod('2026-06-17'), {
      wrapper: wrapper('/dashboard'),
    })
    expect(result.current.period).toMatchObject({
      key: 'month',
      startDate: '2026-06-01',
      endDate: '2026-06-30',
    })
  })

  it('reads the period param from the URL', () => {
    const { result } = renderHook(() => usePeriod('2026-06-17'), {
      wrapper: wrapper('/dashboard?period=year'),
    })
    expect(result.current.period.key).toBe('year')
    expect(result.current.period.startDate).toBe('2026-01-01')
  })

  it('reads custom range params', () => {
    const { result } = renderHook(() => usePeriod('2026-06-17'), {
      wrapper: wrapper('/dashboard?period=custom&from=2026-01-01&to=2026-03-31'),
    })
    expect(result.current.period).toMatchObject({
      key: 'custom',
      startDate: '2026-01-01',
      endDate: '2026-03-31',
    })
  })

  it('setPeriod writes the param and clears from/to for presets', () => {
    const { result } = renderHook(() => usePeriod('2026-06-17'), {
      wrapper: wrapper('/dashboard?period=custom&from=2026-01-01&to=2026-03-31'),
    })
    act(() => result.current.setPeriod('week'))
    expect(result.current.period.key).toBe('week')
    expect(result.current.period.startDate).toBe('2026-06-15')
  })

  it('falls back to month for invalid keys', () => {
    const { result } = renderHook(() => usePeriod('2026-06-17'), {
      wrapper: wrapper('/dashboard?period=bogus'),
    })
    expect(result.current.period.key).toBe('month')
  })
})
