import { describe, expect, it } from 'vitest'

import {
  validateVSLEncryptedEmail,
  validateVSLOptionalEncryptedDate,
  validateVSLRequiredEncryptedDate,
} from '@/features/school-registration/validation'

describe('protected VSL email validation', () => {
  it('accepts ordinary and whitespace-padded email addresses', () => {
    expect(validateVSLEncryptedEmail('teacher@yahoo.com')).toBe(true)
    expect(validateVSLEncryptedEmail('  teacher@yahoo.com  ')).toBe(true)
  })

  it('accepts ciphertext produced before final server validation', () => {
    expect(validateVSLEncryptedEmail('vsl:v1:iv:tag:ciphertext')).toBe(true)
  })

  it('rejects malformed addresses', () => {
    expect(validateVSLEncryptedEmail('teacher@yahoo')).toBe('Enter a valid email address.')
  })
})

describe('protected VSL date validation', () => {
  it('accepts a valid day and the encrypted server representation', () => {
    expect(validateVSLRequiredEncryptedDate('2017-04-12')).toBe(true)
    expect(validateVSLRequiredEncryptedDate('vsl:v1:iv:tag:ciphertext')).toBe(true)
    expect(validateVSLOptionalEncryptedDate('')).toBe(true)
  })

  it('rejects malformed and impossible calendar dates', () => {
    expect(validateVSLRequiredEncryptedDate('04/12/2017')).toBe('Use the date format YYYY-MM-DD.')
    expect(validateVSLRequiredEncryptedDate('2017-02-30')).toBe('Use the date format YYYY-MM-DD.')
    expect(validateVSLRequiredEncryptedDate('')).toBe('Use the date format YYYY-MM-DD.')
  })
})
