import { describe, expect, it } from 'vitest'
import {
  addDays,
  addMonths,
  daysBetween,
  endOfMonth,
  formatDate,
  isSameMonth,
  parseISODate,
  startOfMonth,
  toISODate,
} from './date.js'

describe('toISODate / parseISODate', () => {
  it('round-trips a date', () => {
    const date = new Date(2026, 11, 6)
    expect(toISODate(date)).toBe('2026-12-06')
    expect(parseISODate('2026-12-06').getDate()).toBe(6)
  })
})

describe('addDays', () => {
  it('adds and subtracts days', () => {
    expect(addDays('2026-12-06', 1)).toBe('2026-12-07')
    expect(addDays('2026-12-06', -6)).toBe('2026-11-30')
  })

  it('crosses month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31')
  })

  it('handles leap day', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01')
  })
})

describe('addMonths', () => {
  it('adds months within a year', () => {
    expect(addMonths('2026-01-15', 2)).toBe('2026-03-15')
  })

  it('clamps to the last day of shorter months', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28')
    expect(addMonths('2024-01-31', 1)).toBe('2024-02-29')
  })

  it('crosses year boundaries', () => {
    expect(addMonths('2026-11-10', 3)).toBe('2027-02-10')
    expect(addMonths('2026-12-15', -13)).toBe('2025-11-15')
  })
})

describe('startOfMonth / endOfMonth', () => {
  it('returns month boundaries', () => {
    expect(startOfMonth('2026-12-17')).toBe('2026-12-01')
    expect(endOfMonth('2026-12-17')).toBe('2026-12-31')
    expect(endOfMonth('2026-02-10')).toBe('2026-02-28')
    expect(endOfMonth('2028-02-10')).toBe('2028-02-29')
  })
})

describe('daysBetween', () => {
  it('returns signed whole days', () => {
    expect(daysBetween('2026-12-01', '2026-12-06')).toBe(5)
    expect(daysBetween('2026-12-06', '2026-12-01')).toBe(-5)
    expect(daysBetween('2026-12-06', '2026-12-06')).toBe(0)
  })

  it('spans months and leap years', () => {
    expect(daysBetween('2026-02-01', '2026-03-01')).toBe(28)
    expect(daysBetween('2028-02-01', '2028-03-01')).toBe(29)
  })
})

describe('isSameMonth', () => {
  it('compares year and month only', () => {
    expect(isSameMonth('2026-12-01', '2026-12-31')).toBe(true)
    expect(isSameMonth('2026-12-31', '2027-01-01')).toBe(false)
    expect(isSameMonth('2026-11-30', '2026-12-01')).toBe(false)
  })
})

describe('formatDate', () => {
  it('formats with the given locale options', () => {
    expect(formatDate('2026-12-06', { day: 'numeric', month: 'short', year: 'numeric' })).toBe(
      '6 Dec 2026',
    )
  })
})
