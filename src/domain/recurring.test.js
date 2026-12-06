import { describe, expect, it } from 'vitest'
import {
  dueWithin,
  effectiveNextDue,
  monthlyEquivalent,
  recurringCalendar,
  recurringStatus,
  totalMonthlyRecurring,
} from './recurring.js'

const rec = (over = {}) => ({
  id: 'r1',
  name: 'Netflix',
  amount: 64900,
  billing: 'monthly',
  nextDueDate: '2026-07-01',
  active: true,
  history: [],
  ...over,
})

describe('monthlyEquivalent', () => {
  it('converts yearly and weekly to monthly paise', () => {
    expect(monthlyEquivalent(120000, 'monthly')).toBe(120000)
    expect(monthlyEquivalent(120000, 'yearly')).toBe(10000)
    expect(monthlyEquivalent(10000, 'weekly')).toBe(Math.round((10000 * 52) / 12))
    expect(monthlyEquivalent(120001, 'yearly')).toBe(10000) // 10000.08 → 10000
    expect(monthlyEquivalent(0, 'weekly')).toBe(0)
    expect(monthlyEquivalent(undefined, 'monthly')).toBe(0)
  })

  it('totals active recurrings only', () => {
    const list = [
      rec({ amount: 120000, billing: 'monthly' }),
      rec({ id: 'r2', amount: 120000, billing: 'yearly' }), // 10000
      rec({ id: 'r3', active: false, amount: 999999 }),
    ]
    expect(totalMonthlyRecurring(list)).toBe(130000)
    expect(totalMonthlyRecurring(null)).toBe(0)
  })
})

describe('effectiveNextDue', () => {
  it('returns stored date when it is today or future', () => {
    expect(effectiveNextDue(rec(), { asOf: '2026-06-15' })).toBe('2026-07-01')
    expect(effectiveNextDue(rec(), { asOf: '2026-07-01' })).toBe('2026-07-01')
  })

  it('rolls forward by billing period until >= asOf', () => {
    expect(effectiveNextDue(rec({ nextDueDate: '2026-01-01' }), { asOf: '2026-06-15' })).toBe(
      '2026-07-01',
    )
    expect(
      effectiveNextDue(rec({ billing: 'weekly', nextDueDate: '2026-06-01' }), {
        asOf: '2026-06-20',
      }),
    ).toBe('2026-06-22')
    // yearly 2024-03-01 → 2025 → 2026-03-01 (still < asOf) → 2027-03-01
    expect(
      effectiveNextDue(rec({ billing: 'yearly', nextDueDate: '2024-03-01' }), {
        asOf: '2026-06-15',
      }),
    ).toBe('2027-03-01')
  })

  it('returns null for inactive or missing data', () => {
    expect(effectiveNextDue(rec({ active: false }), { asOf: '2026-06-15' })).toBeNull()
    expect(effectiveNextDue(rec({ nextDueDate: undefined }), { asOf: '2026-06-15' })).toBeNull()
    expect(effectiveNextDue(null, { asOf: '2026-06-15' })).toBeNull()
  })
})

describe('recurringStatus', () => {
  it('is upcoming when due is in the future and unpaid', () => {
    expect(recurringStatus(rec(), { asOf: '2026-06-15' })).toBe('upcoming')
  })

  it('is paid when a payment falls in (due − period, due]', () => {
    // monthly due 2026-07-01; window (2026-06-01, 2026-07-01]
    const paid = rec({ history: [{ date: '2026-06-20', amount: 64900 }] })
    expect(recurringStatus(paid, { asOf: '2026-06-25' })).toBe('paid')
    const onDue = rec({ history: [{ date: '2026-07-01', amount: 64900 }] })
    expect(recurringStatus(onDue, { asOf: '2026-06-20' })).toBe('paid')
  })

  it('does not count payments outside the window', () => {
    const old = rec({ history: [{ date: '2026-05-15', amount: 64900 }] })
    expect(recurringStatus(old, { asOf: '2026-06-20' })).toBe('upcoming')
    const after = rec({ history: [{ date: '2026-07-05', amount: 64900 }] })
    // 07-05 > due 07-01 → covers the NEXT occurrence, not this one
    expect(recurringStatus(after, { asOf: '2026-06-20' })).toBe('upcoming')
  })

  it('is overdue when stored due passed unpaid', () => {
    expect(recurringStatus(rec({ nextDueDate: '2026-06-01' }), { asOf: '2026-06-20' })).toBe(
      'overdue',
    )
  })

  it('overdue when the stored due passed unpaid, even if a later payment exists', () => {
    const r = rec({
      nextDueDate: '2026-05-01',
      history: [{ date: '2026-05-20', amount: 64900 }],
    })
    expect(recurringStatus(r, { asOf: '2026-06-20' })).toBe('overdue')
    // Payment on 06-15 covers the first occurrence >= 06-15 (07-01),
    // not the stale stored due 06-01 → still overdue.
    const r2 = rec({
      nextDueDate: '2026-06-01',
      history: [{ date: '2026-06-15', amount: 64900 }],
    })
    expect(recurringStatus(r2, { asOf: '2026-06-20' })).toBe('overdue')
    // A payment inside the stored window marks it paid.
    const r3 = rec({
      nextDueDate: '2026-06-01',
      history: [{ date: '2026-05-20', amount: 64900 }],
    })
    expect(recurringStatus(r3, { asOf: '2026-06-20' })).toBe('paid')
  })

  it('returns null for inactive', () => {
    expect(recurringStatus(rec({ active: false }), { asOf: '2026-06-15' })).toBeNull()
  })
})

describe('dueWithin', () => {
  it('returns items due within N days sorted by urgency', () => {
    const list = [
      rec({ id: 'far', nextDueDate: '2026-07-20' }),
      rec({ id: 'soon', nextDueDate: '2026-06-25' }),
      rec({ id: 'over', nextDueDate: '2026-06-10' }),
      rec({ id: 'paid', nextDueDate: '2026-06-18', history: [{ date: '2026-06-15', amount: 1 }] }),
      rec({ id: 'off', active: false, nextDueDate: '2026-06-16' }),
    ]
    const out = dueWithin(list, { asOf: '2026-06-20', days: 7 })
    // 'far' is 30 days out → excluded; 'paid' excluded; 'off' inactive
    expect(out.map((o) => o.recurring.id)).toEqual(['over', 'soon'])
    expect(out[0].daysUntil).toBe(-10)
    expect(out[0].status).toBe('overdue')
    expect(out[1].daysUntil).toBe(5)
  })

  it('handles empty input', () => {
    expect(dueWithin([], { asOf: '2026-01-01' })).toEqual([])
    expect(dueWithin(null)).toEqual([])
  })
})

describe('recurringCalendar', () => {
  it('maps occurrences across the window', () => {
    const cal = recurringCalendar(
      [
        rec({ nextDueDate: '2026-06-25' }),
        rec({ id: 'w', billing: 'weekly', nextDueDate: '2026-06-22', amount: 100 }),
      ],
      { asOf: '2026-06-20', days: 14 },
    )
    expect(cal['2026-06-25']).toHaveLength(1)
    expect(cal['2026-06-22']).toHaveLength(1)
    expect(cal['2026-06-29']).toHaveLength(1) // weekly next
    expect(cal['2026-07-25']).toBeUndefined() // beyond 14 days? 06-20+14=07-04 → yes beyond
    expect(cal['2026-07-06']).toBeUndefined()
  })

  it('includes multiple occurrences for weekly items', () => {
    const cal = recurringCalendar([rec({ billing: 'weekly', nextDueDate: '2026-06-22' })], {
      asOf: '2026-06-20',
      days: 21,
    })
    // window ends 2026-07-11, so 2026-07-13 is outside
    expect(Object.keys(cal).sort()).toEqual(['2026-06-22', '2026-06-29', '2026-07-06'])
  })

  it('handles empty input and inactive items', () => {
    expect(recurringCalendar([], { asOf: '2026-01-01' })).toEqual({})
    expect(recurringCalendar([rec({ active: false })], { asOf: '2026-01-01' })).toEqual({})
  })
})
