import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  decryptVSLValue,
  encryptVSLValue,
  isEncryptedVSLValue,
} from '@/features/school-registration/encryption'

describe('VSL field encryption', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('round-trips Vietnamese text and uses a fresh IV', () => {
    vi.stubEnv('VSL_DATA_ENCRYPTION_KEY', Buffer.alloc(32, 7).toString('base64'))
    const first = encryptVSLValue('Đức Tin và Cộng Đoàn')
    const second = encryptVSLValue('Đức Tin và Cộng Đoàn')
    expect(isEncryptedVSLValue(first)).toBe(true)
    expect(first).not.toBe(second)
    expect(decryptVSLValue(first)).toBe('Đức Tin và Cộng Đoàn')
  })

  it('does not double-encrypt and detects tampering', () => {
    vi.stubEnv('VSL_DATA_ENCRYPTION_KEY', Buffer.alloc(32, 8).toString('hex'))
    const encrypted = String(encryptVSLValue('sensitive'))
    expect(encryptVSLValue(encrypted)).toBe(encrypted)
    const replacement = encrypted.endsWith('A') ? 'B' : 'A'
    expect(() => decryptVSLValue(`${encrypted.slice(0, -1)}${replacement}`)).toThrow()
  })

  it('passes legacy plaintext through during migration', () => {
    expect(decryptVSLValue('legacy value')).toBe('legacy value')
    expect(decryptVSLValue(null)).toBeNull()
  })

  it('can read an older key during a controlled rotation', () => {
    const oldKey = Buffer.alloc(32, 11).toString('base64')
    const newKey = Buffer.alloc(32, 12).toString('base64')
    vi.stubEnv('VSL_DATA_ENCRYPTION_KEY', oldKey)
    const encrypted = encryptVSLValue('retain during rotation')
    vi.stubEnv('VSL_DATA_ENCRYPTION_KEY', newKey)
    vi.stubEnv('VSL_DATA_ENCRYPTION_PREVIOUS_KEYS', oldKey)
    expect(decryptVSLValue(encrypted)).toBe('retain during rotation')
  })

  it('accepts a strongly sized secret even when its representation is not canonical Base64', () => {
    vi.stubEnv('VSL_DATA_ENCRYPTION_KEY', 'password-manager-prefix:7Z3!mK9@qL2#vN8$xR4%tY6&wP1*')
    const encrypted = encryptVSLValue('stable derived key')
    expect(decryptVSLValue(encrypted)).toBe('stable derived key')
  })

  it('accepts a quoted Base64 key with surrounding whitespace', () => {
    const key = Buffer.alloc(32, 13).toString('base64')
    vi.stubEnv('VSL_DATA_ENCRYPTION_KEY', `  "${key}"  `)
    const encrypted = encryptVSLValue('quoted key')
    expect(decryptVSLValue(encrypted)).toBe('quoted key')
  })
})
