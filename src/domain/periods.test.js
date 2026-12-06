import { describe, expect, it } from 'vitest'
import { isPeriodKey, PERIODS, resolvePeriod } from './periods.js'

// 2026-06-17 is a Wednesday.
const ASOF = '2026-06-17'

describe('isPeriodKey', () => {
  it('accepts known keys and rejects others', () => {
    expect(isPeriodKey('month')).toBe(true)
    expect(isPeriodKey('custom')).toBe(true)
    expect(isPeriodKey('fortnight')).toBe(false)
    expect(isPeriodKey(null)).toBe(false)
  })
})

describe('resolvePeriod', () => {
  it('today collapses to a single day', () => {
    expect(resolvePeriod('today', ASOF)).toMatchObject({
      startDate: '2026-06-17',
      endDate: '2026-06-17',
    })
  })

  it('week runs Monday to Sunday containing asOf', () => {
    // Wed 2026-06-17 → Mon 06-15 … Sun 06-21
    expect(resolvePeriod('week', ASOF)).toMatchObject({
      startDate: '2026-06-15',
      endDate: '2026-06-21',
    })
  })

  it('week handles Sunday and Monday edges', () => {
    // Sun 2026-06-21 belongs to the same Mon–Sun week
    expect(resolvePeriod('week', '2026-06-21')).toMatchObject({
      startDate: '2026-06-15',
      endDate: '2026-06-21',
    })
    // Mon 2026-06-22 starts a new week
    expect(resolvePeriod('week', '2026-06-22')).toMatchObject({
      startDate: '2026-06-22',
      endDate: '2026-06-28',
    })
  })

  it('month and last-month resolve calendar months', () => {
    expect(resolvePeriod('month', ASOF)).toMatchObject({
      startDate: '2026-06-01',
      endDate: '2026-06-30',
    })
    expect(resolvePeriod('last-month', ASOF)).toMatchObject({
      startDate: '2026-05-01',
      endDate: '2026-05-31',
    })
  })

  it('last-month crosses year boundary', () => {
    expect(resolvePeriod('last-month', '2026-01-15')).toMatchObject({
      startDate: '2025-12-01',
      endDate: '2025-12-31',
    })
  })

  it('quarter covers three calendar months', () => {
    // June is in Q2 → Apr 1 … Jun 30
    expect(resolvePeriod('quarter', ASOF)).toMatchObject({
      startDate: '2026-04-01',
      endDate: '2026-06-30',
    })
    expect(resolvePeriod('quarter', '2026-02-01')).toMatchObject({
      startDate: '2026-01-01',
      endDate: '2026-03-31',
    })
  })

  it('year covers the full calendar year', () => {
    expect(resolvePeriod('year', ASOF)).toEqual({
      key: 'year',
      label: 'Year',
      startDate: '2026-01-01',
      endDate: '2026-12-31',
    })
  })

  it('custom needs both from and to, ordered', () => {
    const custom = { from: '2026-01-01', to: '2026-03-31' }
    expect(resolvePeriod('custom', ASOF, custom)).toMatchObject({
      startDate: '2026-01-01',
      endDate: '2026-03-31',
    })
    expect(resolvePeriod('custom', ASOF, { from: '2026-01-01' })).toBeNull()
    expect(resolvePeriod('custom', ASOF, { from: '2026-03-31', to: '2026-01-01' })).toBeNull()
  })

  it('returns null for unknown keys or bad asOf', () => {
    expect(resolvePeriod('nope', ASOF)).toBeNull()
    expect(resolvePeriod('month', 'bad')).toBeNull()
    expect(resolvePeriod('month', null)).toBeNull()
  })

  it('labels come from the PERIODS table', () => {
    for (const p of PERIODS) {
      const r = resolvePeriod(p.key, ASOF, { from: '2026-01-01', to: '2026-01-31' })
      expect(r?.label).toBe(p.label)
    }
  })
})
