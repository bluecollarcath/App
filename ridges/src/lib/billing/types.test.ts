import { describe, expect, it } from 'vitest'
import { describePeriod } from './types'

describe('describePeriod', () => {
  it('reads store billing periods', () => {
    expect(describePeriod('P1M')).toBe('per month')
    expect(describePeriod('P1Y')).toBe('per year')
    expect(describePeriod('P1W')).toBe('per week')
    expect(describePeriod('P7D')).toBe('per week')
    expect(describePeriod('P3M')).toBe('every 3 months')
  })
  it('ignores missing or unknown values', () => {
    expect(describePeriod(null)).toBeUndefined()
    expect(describePeriod(undefined)).toBeUndefined()
    expect(describePeriod('P1Y2M')).toBeUndefined()
  })
})
