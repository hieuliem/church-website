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
