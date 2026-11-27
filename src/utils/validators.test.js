import { describe, expect, it } from 'vitest'
import {
  validateAccountNumber,
  validateAmount,
  validateEmail,
  validatePassword,
  validatePhone,
} from './validators'

describe('form validators', () => {
  it('validates email addresses', () => {
    expect(validateEmail('karthik@test.com')).toBe('')
    expect(validateEmail('not-an-email')).not.toBe('')
    expect(validateEmail('')).not.toBe('')
  })

  it('enforces password length (8-72) with letter and digit', () => {
    expect(validatePassword('Secure123')).toBe('')
    expect(validatePassword('short1')).not.toBe('')
    expect(validatePassword('onlyletters')).not.toBe('')
    expect(validatePassword('12345678')).not.toBe('')
  })

  it('enforces 10-digit Indian mobile numbers starting with 6-9', () => {
    expect(validatePhone('9876543210')).toBe('')
    expect(validatePhone('6123456789')).toBe('')
    expect(validatePhone('5123456789')).not.toBe('')
    expect(validatePhone('98765')).not.toBe('')
  })

  it('enforces 10-digit account numbers', () => {
    expect(validateAccountNumber('1234567890')).toBe('')
    expect(validateAccountNumber('12345')).not.toBe('')
    expect(validateAccountNumber('12345abcde')).not.toBe('')
  })

  it('validates amounts, 2-decimal limit, and min/max bounds', () => {
    expect(validateAmount('500', { min: 0.01, max: 100000 })).toBe('')
    expect(validateAmount('99.95', { min: 0.01, max: 100000 })).toBe('')
    expect(validateAmount('99.999', { min: 0.01, max: 100000 })).not.toBe('')
    expect(validateAmount('0', { min: 0.01, max: 100000 })).not.toBe('')
    expect(validateAmount('150000', { min: 0.01, max: 100000 })).not.toBe('')
  })
})