import { describe, expect, it } from 'vitest'
import { clamp, formatPercent, safeDivide } from './percent.js'

describe('clamp', () => {
  it('clamps below min and above max', () => {
    expect(clamp(-5, 0, 10)).toBe(0)
    expect(clamp(15, 0, 10)).toBe(10)
    expect(clamp(5, 0, 10)).toBe(5)
  })
})

describe('safeDivide', () => {
  it('divides normally', () => {
    expect(safeDivide(10, 4)).toBe(2.5)
  })

  it('returns 0 for zero or invalid denominators', () => {
    expect(safeDivide(10, 0)).toBe(0)
    expect(safeDivide(10, NaN)).toBe(0)
    expect(safeDivide(NaN, 2)).toBe(0)
  })
})

describe('formatPercent', () => {
  it('formats a fraction as a percent', () => {
    expect(formatPercent(0.125)).toBe('12.5%')
    expect(formatPercent(1)).toBe('100.0%')
    expect(formatPercent(0)).toBe('0.0%')
  })

  it('handles negatives and signed output', () => {
    expect(formatPercent(-0.05)).toBe('−5.0%')
    expect(formatPercent(0.05, { signed: true })).toBe('+5.0%')
    expect(formatPercent(-0.05, { signed: true })).toBe('−5.0%')
  })

  it('respects decimals option', () => {
    expect(formatPercent(0.1234, { decimals: 2 })).toBe('12.34%')
    expect(formatPercent(0.1234, { decimals: 0 })).toBe('12%')
  })

  it('returns a dash for non-finite input', () => {
    expect(formatPercent(NaN)).toBe('—')
    expect(formatPercent(Infinity)).toBe('—')
  })
})
