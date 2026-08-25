const VSL_ENCRYPTED_PREFIX = 'vsl:v1:'
const EMAIL_PATTERN =
  /^(?!.*\.\.)[\w!#$%&'*+/=?^`{|}~-](?:[\w!#$%&'*+/=?^`{|}~.-]*[\w!#$%&'*+/=?^`{|}~-])?@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/i

/**
 * Payload runs field beforeChange hooks before its final field validation. Protected email
 * fields therefore reach this validator as ciphertext on the server, while the Admin client
 * validates the original address. Both representations are intentional and safe to accept.
 */
export function validateVSLEncryptedEmail(value: unknown): true | string {
  if (value === null || value === undefined || value === '') return true
  if (typeof value !== 'string') return 'Enter a valid email address.'
  if (value.startsWith(VSL_ENCRYPTED_PREFIX)) return true
  return EMAIL_PATTERN.test(value.trim()) ? true : 'Enter a valid email address.'
}

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const parsed = new Date(Date.UTC(year, month - 1, day))
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  )
}

function validateEncryptedDate(value: unknown, required: boolean): true | string {
  if (value === null || value === undefined || value === '') {
    return required ? 'Use the date format YYYY-MM-DD.' : true
  }
  if (typeof value !== 'string') return 'Use the date format YYYY-MM-DD.'
  if (value.startsWith(VSL_ENCRYPTED_PREFIX)) return true
  return isCalendarDate(value.trim()) ? true : 'Use the date format YYYY-MM-DD.'
}

export const validateVSLRequiredEncryptedDate = (value: unknown): true | string =>
  validateEncryptedDate(value, true)

export const validateVSLOptionalEncryptedDate = (value: unknown): true | string =>
  validateEncryptedDate(value, false)
