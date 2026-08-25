import { describe, expect, it } from 'vitest'

import { validateVSLEncryptedEmail } from '@/features/school-registration/validation'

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
