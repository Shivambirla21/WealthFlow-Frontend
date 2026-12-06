import { describe, expect, it } from 'vitest'
import { evaluateGoal, evaluateGoals, goalSaved } from './goals.js'
import { monthsBetween } from '../utils/date.js'

const goal = (over = {}) => ({
  id: 'g1',
  name: 'Emergency fund',
  targetAmount: 600000,
  targetDate: '2027-06-30',
  monthlyContribution: 50000,
  createdAt: '2026-01-01T00:00:00.000Z',
  ...over,
})

const contrib = (over = {}) => ({
  id: 'c1',
  goalId: 'g1',
  amount: 100000,
  date: '2026-06-01',
  ...over,
})

describe('monthsBetween', () => {
  it('counts whole months honouring day-of-month', () => {
    expect(monthsBetween('2026-01-15', '2026-06-14')).toBe(4)
    expect(monthsBetween('2026-01-15', '2026-06-15')).toBe(5)
    expect(monthsBetween('2026-01-31', '2026-02-28')).toBe(0)
    expect(monthsBetween('2026-06-15', '2026-01-15')).toBe(-5)
    expect(monthsBetween('2026-12-01', '2027-01-01')).toBe(1)
  })
})

describe('goalSaved', () => {
  it('sums only contributions for the goal', () => {
    const cs = [
      contrib({ amount: 100 }),
      contrib({ id: 'c2', amount: 200 }),
      contrib({ id: 'c3', goalId: 'g2', amount: 999 }),
    ]
    expect(goalSaved('g1', cs)).toBe(300)
    expect(goalSaved('g1', [])).toBe(0)
    expect(goalSaved('g1', null)).toBe(0)
  })
})

describe('evaluateGoal', () => {
  it('computes progress, remaining and percent', () => {
    const r = evaluateGoal(goal(), [contrib({ amount: 200000 })], { asOf: '2026-06-01' })
    expect(r.saved).toBe(200000)
    expect(r.remaining).toBe(400000)
    expect(r.percent).toBeCloseTo(1 / 3)
  })

  it('projects completion and marks on-track when it lands in target month', () => {
    // target 2027-06-30, asOf 2026-06-01 → 12 months remaining.
    // remaining 400000 / 50000 = 8 months → completes 2027-02 → ahead? month 2027-02 < 2027-06 → ahead
    const r = evaluateGoal(goal(), [contrib({ amount: 200000 })], { asOf: '2026-06-01' })
    expect(r.monthsRemaining).toBe(12)
    expect(r.monthlyNeeded).toBe(Math.ceil(400000 / 12))
    expect(r.projectedCompletion).toBe('2027-02-01')
    expect(r.status).toBe('ahead')
  })

  it('marks on-track when projection lands in the target month', () => {
    // remaining 600000 needs exactly 12 months at 50000 → 2027-06
    const r = evaluateGoal(goal({ targetAmount: 800000 }), [], { asOf: '2026-06-01' })
    // saved 0, remaining 800000, monthly 50000 → 16 months → 2027-10 → behind
    expect(r.status).toBe('behind')
    const onTrack = evaluateGoal(
      goal({ targetAmount: 1100000, monthlyContribution: 50000 }),
      [contrib({ amount: 500000 })],
      { asOf: '2026-06-01' },
    )
    // remaining 600000 → 12 months → 2027-06-01 → on-track
    expect(onTrack.projectedCompletion).toBe('2027-06-01')
    expect(onTrack.status).toBe('on-track')
  })

  it('marks behind with no contribution path', () => {
    const r = evaluateGoal(goal({ monthlyContribution: 0 }), [], { asOf: '2026-06-01' })
    expect(r.projectedCompletion).toBeNull()
    expect(r.status).toBe('behind')
    expect(r.monthlyNeeded).toBe(Math.ceil(600000 / 12))
  })

  it('treats fully funded goals as ahead', () => {
    const r = evaluateGoal(goal(), [contrib({ amount: 700000 })], { asOf: '2026-06-01' })
    expect(r.remaining).toBe(0)
    expect(r.monthlyNeeded).toBe(0)
    expect(r.projectedCompletion).toBe('2026-06-01')
    expect(r.status).toBe('ahead')
  })

  it('handles over-funded goals', () => {
    const r = evaluateGoal(goal(), [contrib({ amount: 900000 })], { asOf: '2026-06-01' })
    expect(r.remaining).toBe(0)
    expect(r.percent).toBe(1.5)
  })

  it('requires the full remaining amount when the target date has passed', () => {
    const r = evaluateGoal(goal(), [contrib({ amount: 100000 })], { asOf: '2027-12-01' })
    expect(r.monthsRemaining).toBe(0)
    expect(r.monthlyNeeded).toBe(500000)
    expect(r.status).toBe('behind')
  })

  it('handles leap-year month math', () => {
    // 2028 is a leap year; Jan 31 → Mar 31 is exactly 2 months.
    const r = evaluateGoal(
      goal({ targetDate: '2028-03-31', targetAmount: 120000, monthlyContribution: 10000 }),
      [],
      { asOf: '2028-01-31' },
    )
    expect(r.monthsRemaining).toBe(2)
    expect(r.monthlyNeeded).toBe(60000)
    expect(r.status).toBe('behind') // needs 12 months, has 2
    // Jan 31 → Feb 29 is NOT a full month (29 < 31).
    expect(monthsBetween('2028-01-31', '2028-02-29')).toBe(0)
    expect(monthsBetween('2028-01-31', '2028-03-31')).toBe(2)
  })

  it('handles empty and malformed input', () => {
    const r = evaluateGoal(goal(), [], { asOf: '2026-06-01' })
    expect(r.saved).toBe(0)
    expect(r.percent).toBe(0)
    const bad = evaluateGoal({ id: 'x' }, null)
    expect(bad.saved).toBe(0)
    expect(bad.target).toBe(0)
    expect(bad.percent).toBeNull()
  })
})

describe('evaluateGoals', () => {
  it('sorts by targetDate ascending, undated last', () => {
    const goals = [
      goal({ id: 'late', targetDate: '2028-01-01' }),
      goal({ id: 'early', targetDate: '2026-12-31' }),
      goal({ id: 'none', targetDate: undefined }),
    ]
    const out = evaluateGoals(goals, [], { asOf: '2026-06-01' })
    expect(out.map((g) => g.goal.id)).toEqual(['early', 'late', 'none'])
  })

  it('handles empty input', () => {
    expect(evaluateGoals([], [], { asOf: '2026-01-01' })).toEqual([])
    expect(evaluateGoals(null)).toEqual([])
  })
})
