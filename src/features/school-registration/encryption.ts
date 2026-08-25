import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'

import type { FieldHook } from 'payload'

const PREFIX = 'vsl:v1'
const IV_BYTES = 12

function normalizeConfiguredKey(configured: string): string {
  let normalized = configured
    .trim()
    .replace(/^base64:/i, '')
    .replace(/^hex:/i, '')
  const first = normalized.at(0)
  const last = normalized.at(-1)
  if (
    normalized.length >= 2 &&
    first === last &&
    (first === '"' || first === "'" || first === '`')
  ) {
    normalized = normalized.slice(1, -1).trim()
  }
  return normalized.replace(/\s+/g, '')
}

function parseKey(configured: string, label: string): Buffer {
  const normalized = normalizeConfiguredKey(configured)
  if (/^[a-f\d]{64}$/i.test(normalized)) return Buffer.from(normalized, 'hex')

  const decoded = Buffer.from(normalized, 'base64')
  if (decoded.length === 32) return decoded

  // A high-entropy secret can occasionally arrive with non-Base64 formatting added by a
  // password manager or hosting UI. Deriving a fixed key keeps the secret's entropy while
  // avoiding a deployment failure caused only by its representation.
  if (normalized.length >= 32) return createHash('sha256').update(normalized, 'utf8').digest()

  throw new Error(
    `${label} must be a 32-byte Base64/hex key or another secret of at least 32 characters. Received ${normalized.length} characters (${decoded.length} decoded bytes).`,
  )
}

function getEncryptionKeys(): Buffer[] {
  const configured = process.env.VSL_DATA_ENCRYPTION_KEY?.trim()
  if (configured) {
    const previous = (process.env.VSL_DATA_ENCRYPTION_PREVIOUS_KEYS || '')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean)
    const keys = [configured, ...previous].map((value, index) =>
      parseKey(
        value,
        index === 0 ? 'VSL_DATA_ENCRYPTION_KEY' : `VSL previous encryption key ${index}`,
      ),
    )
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
