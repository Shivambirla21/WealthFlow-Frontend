import { describe, expect, it } from 'vitest'
import { formatMoney, fromPaise, toPaise } from './money.js'

describe('toPaise', () => {
  it('converts whole rupees', () => {
    expect(toPaise(100)).toBe(10000)
  })

  it('converts decimal rupees without float drift', () => {
    expect(toPaise(19.99)).toBe(1999)
    expect(toPaise(0.07)).toBe(7)
    expect(toPaise(1.005)).toBe(101)
  })

  it('accepts strings with commas and spaces', () => {
    expect(toPaise('1,23,456.78')).toBe(12345678)
    expect(toPaise(' 42 ')).toBe(4200)
  })

  it('handles zero and negatives', () => {
    expect(toPaise(0)).toBe(0)
    expect(toPaise(-5.5)).toBe(-550)
  })

  it('throws on non-finite input', () => {
    expect(() => toPaise('abc')).toThrow(TypeError)
    expect(() => toPaise(NaN)).toThrow(TypeError)
    expect(() => toPaise(undefined)).toThrow(TypeError)
  })
})

describe('fromPaise', () => {
  it('converts paise to rupees', () => {
    expect(fromPaise(123456)).toBe(1234.56)
    expect(fromPaise(0)).toBe(0)
    expect(fromPaise(-550)).toBe(-5.5)
  })

  it('rejects non-integer paise', () => {
    expect(() => fromPaise(10.5)).toThrow(TypeError)
  })
})

describe('formatMoney', () => {
  it('formats with Indian grouping by default', () => {
    expect(formatMoney(12345678)).toBe('₹1,23,456.78')
    expect(formatMoney(10000000)).toBe('₹1,00,000')
    expect(formatMoney(500)).toBe('₹5')
  })

  it('formats with international grouping', () => {
    expect(formatMoney(12345678, { grouping: 'international' })).toBe('₹123,456.78')
  })

  it('supports custom currency symbol', () => {
    expect(formatMoney(123456, { currency: '$' })).toBe('$1,234.56')
  })

  it('adds sign only when signed is true', () => {
    expect(formatMoney(100000, { signed: true })).toBe('+₹1,000')
    expect(formatMoney(-100000, { signed: true })).toBe('−₹1,000')
    expect(formatMoney(-100000)).toBe('−₹1,000')
    expect(formatMoney(0, { signed: true })).toBe('₹0')
  })

  it('formats compact large amounts', () => {
    expect(formatMoney(1234560000, { compact: true })).toContain('₹')
    expect(formatMoney(1234560000, { compact: true })).toMatch(/[0-9]/)
  })

  it('handles empty and large values', () => {
    expect(formatMoney(0)).toBe('₹0')
    expect(formatMoney(999999999999)).toBe('₹9,99,99,99,999.99')
    expect(formatMoney(-1)).toBe('−₹0.01')
  })

  it('rejects non-integer paise', () => {
    expect(() => formatMoney(1.5)).toThrow(TypeError)
  })
})
