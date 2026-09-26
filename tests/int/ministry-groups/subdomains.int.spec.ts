import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  normalizeSubdomainName,
  validateSubdomainName,
} from '@/collections/Ministries/subdomainName'
import { resolveMinistrySlug } from '@/features/ministry-groups/server/resolveMinistrySlug'

const { find } = vi.hoisted(() => ({ find: vi.fn() }))
vi.mock('server-only', () => ({}))
vi.mock('@payload-config', () => ({ default: Promise.resolve({}) }))
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))

beforeEach(() => find.mockReset())

describe('ministry subdomain names', () => {
  it('normalizes names and stores empty optional names as null', () => {
    expect(normalizeSubdomainName(' AveMaria ')).toBe('avemaria')
    expect(normalizeSubdomainName('  ')).toBeNull()
    expect(normalizeSubdomainName(undefined)).toBeUndefined()
  })

  it.each(['avemaria', 'ave-maria', 'a', 'a'.repeat(63), '', null])('accepts %s', (name) => {
    expect(validateSubdomainName(name)).toBe(true)
  })

  it.each([
    'www',
    'WWW',
    '-choir',
    'choir-',
    'a.b',
    'avemaria.chungnhan.org',
    'ca đoàn',
    'a'.repeat(64),
  ])('rejects %s', (name) => expect(validateSubdomainName(name)).not.toBe(true))
})

describe('runtime ministry routing', () => {
  it('resolves a newly published alias and re-queries after it changes', async () => {
    find.mockResolvedValueOnce({ docs: [{ slug: 'ca-doan-ave-maria' }] })
    expect(await resolveMinistrySlug('avemaria', true)).toBe('ca-doan-ave-maria')
    expect(find).toHaveBeenLastCalledWith(
      expect.objectContaining({
        draft: false,
        where: { subdomainName: { equals: 'avemaria' }, _status: { equals: 'published' } },
      }),
    )
    find.mockResolvedValue({ docs: [] })
    expect(await resolveMinistrySlug('avemaria', true)).toBe('avemaria')
  })

  it('gives canonical path slugs priority over another ministry alias', async () => {
    find.mockResolvedValueOnce({ docs: [{ slug: 'avemaria' }] })
    expect(await resolveMinistrySlug('avemaria')).toBe('avemaria')
    expect(find).toHaveBeenCalledTimes(1)
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { slug: { equals: 'avemaria' }, _status: { equals: 'published' } },
      }),
    )
  })

  it('preserves short /ministries aliases and the VSL canonical slug', async () => {
    find
      .mockResolvedValueOnce({ docs: [] })
      .mockResolvedValueOnce({ docs: [{ slug: 'truong-thanh-vinh-son-liem' }] })
    expect(await resolveMinistrySlug('vsl')).toBe('truong-thanh-vinh-son-liem')
  })

  it('falls back to the slug when no published subdomain is assigned', async () => {
    find
      .mockResolvedValueOnce({ docs: [] })
      .mockResolvedValueOnce({ docs: [{ slug: 'ca-doan-teresa' }] })
    expect(await resolveMinistrySlug('ca-doan-teresa', true)).toBe('ca-doan-teresa')
  })

  it('preserves legacy folder slugs without a CMS record', async () => {
    find.mockResolvedValue({ docs: [] })
    expect(await resolveMinistrySlug('legacy-group', true)).toBe('legacy-group')
  })
})
