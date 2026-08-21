import { describe, expect, it } from 'vitest'

import { isDeathNoticeActive } from '@/features/parish-information/lib/isDeathNoticeActive'

const now = new Date('2026-08-21T16:00:00.000Z')

describe('isDeathNoticeActive', () => {
  it('requires the notice to be enabled', () => {
    expect(isDeathNoticeActive(undefined, now)).toBe(false)
    expect(isDeathNoticeActive({ enabled: false }, now)).toBe(false)
  })

  it('shows an enabled notice during its display period', () => {
    expect(
      isDeathNoticeActive(
        {
          enabled: true,
          startsAt: '2026-08-21T15:00:00.000Z',
          endsAt: '2026-08-22T15:00:00.000Z',
        },
        now,
      ),
    ).toBe(true)
  })

  it('hides a notice before it starts and as soon as it ends', () => {
    expect(
      isDeathNoticeActive({ enabled: true, startsAt: '2026-08-21T17:00:00.000Z' }, now),
    ).toBe(false)
    expect(
      isDeathNoticeActive({ enabled: true, endsAt: '2026-08-21T16:00:00.000Z' }, now),
    ).toBe(false)
  })

  it('allows an enabled notice without date limits', () => {
    expect(isDeathNoticeActive({ enabled: true }, now)).toBe(true)
  })
})
