import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'

import type { FieldHook } from 'payload'

const PREFIX = 'vsl:v1'
const IV_BYTES = 12

function parseKey(configured: string): Buffer {
  const key = /^[a-f\d]{64}$/i.test(configured)
    ? Buffer.from(configured, 'hex')
    : Buffer.from(configured, 'base64')
  if (key.length !== 32) {
    throw new Error('VSL encryption keys must contain exactly 32 bytes (base64 or hex).')
  }
  return key
}

function getEncryptionKeys(): Buffer[] {
  const configured = process.env.VSL_DATA_ENCRYPTION_KEY?.trim()
  if (configured) {
    const previous = (process.env.VSL_DATA_ENCRYPTION_PREVIOUS_KEYS || '')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean)
    const keys = [configured, ...previous].map(parseKey)
    return keys
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('VSL_DATA_ENCRYPTION_KEY is required in production.')
  }
  return [
    createHash('sha256')
      .update(process.env.PAYLOAD_SECRET || 'chung-nhan-vsl-local-development-only')
      .digest(),
  ]
}

export function isEncryptedVSLValue(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith(`${PREFIX}:`)
}

export function encryptVSLValue(value: unknown): unknown {
  if (value === null || value === undefined || value === '' || isEncryptedVSLValue(value))
    return value

  const plaintext = typeof value === 'string' ? value : JSON.stringify(value)
  const iv = randomBytes(IV_BYTES)
  const cipher = createCipheriv('aes-256-gcm', getEncryptionKeys()[0], iv)
  cipher.setAAD(Buffer.from(PREFIX))
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return [
    PREFIX,
    iv.toString('base64url'),
    tag.toString('base64url'),
    encrypted.toString('base64url'),
  ].join(':')
}

export function decryptVSLValue(value: unknown): unknown {
  if (!isEncryptedVSLValue(value)) return value
  const parts = value.split(':')
  if (parts.length !== 5 || `${parts[0]}:${parts[1]}` !== PREFIX) {
    throw new Error('The encrypted VSL value has an unsupported format.')
  }
  const [, , ivValue, tagValue, encryptedValue] = parts
  const iv = Buffer.from(ivValue, 'base64url')
  const tag = Buffer.from(tagValue, 'base64url')
  if (iv.length !== IV_BYTES || tag.length !== 16)
    throw new Error('The encrypted VSL value is invalid.')

  for (const key of getEncryptionKeys()) {
    try {
      const decipher = createDecipheriv('aes-256-gcm', key, iv)
      decipher.setAAD(Buffer.from(PREFIX))
      decipher.setAuthTag(tag)
      return Buffer.concat([
        decipher.update(Buffer.from(encryptedValue, 'base64url')),
        decipher.final(),
      ]).toString('utf8')
    } catch {
      // Authenticated decryption safely tries the next retained rotation key.
    }
  }
  throw new Error('The encrypted VSL value could not be authenticated with an available key.')
}

export const encryptVSLField: FieldHook = ({ req, value }) =>
  req.context.vslDisableEncryption === true ? value : encryptVSLValue(value)

export const decryptVSLField: FieldHook = ({ value }) => decryptVSLValue(value)

export const vslEncryptedFieldHooks = {
  afterRead: [decryptVSLField],
  beforeChange: [encryptVSLField],
}
