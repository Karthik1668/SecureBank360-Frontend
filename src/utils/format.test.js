import { describe, expect, it } from 'vitest'
import { dateTime, maskAccount, money } from './format'

describe('format utilities', () => {
  it('formats INR currency with Indian comma grouping and 2 decimals', () => {
    expect(money(100000)).toBe('₹1,00,000.00')
    expect(money(250.5)).toBe('₹250.50')
    expect(money(0)).toBe('₹0.00')
  })

  it('returns ₹0.00 for invalid money values', () => {
    expect(money('not-a-number')).toBe('₹0.00')
  })

  it('masks account numbers showing only the last 4 digits', () => {
    expect(maskAccount('1234567890')).toBe('XXXXXX7890')
    expect(maskAccount('')).toBe('XXXXXXXXXX')
  })

  it('formats valid timestamps and returns dash for empty or invalid dates', () => {
    expect(dateTime(null)).toBe('—')
    expect(dateTime('invalid-date')).toBe('—')
    expect(dateTime('2026-11-24T10:15:30.123')).toContain('2026')
  })
})