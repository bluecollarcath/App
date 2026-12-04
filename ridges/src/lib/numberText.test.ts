import { describe, expect, it } from 'vitest'
import { cleanNumberText } from './numberText'

describe('cleanNumberText', () => {
  it('drops leading zeros but keeps decimals', () => {
    expect(cleanNumberText('05')).toBe('5')
    expect(cleanNumberText('0005000')).toBe('5000')
    expect(cleanNumberText('0.5')).toBe('0.5')
    expect(cleanNumberText('007.25')).toBe('7.25')
    expect(cleanNumberText('0')).toBe('0')
    expect(cleanNumberText('-05')).toBe('-5')
  })
  it('accepts pasted numbers with commas', () => {
    expect(cleanNumberText('12,500')).toBe('12500')
    expect(cleanNumberText(' 1,000.50 ')).toBe('1000.50')
  })
})
