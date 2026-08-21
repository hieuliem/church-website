import { describe, expect, it } from 'vitest'

import { filterActiveAnnouncements } from '@/features/parish-information/lib/filterActiveAnnouncements'

const now = new Date('2026-08-21T12:00:00.000Z')

describe('filterActiveAnnouncements', () => {
  it('keeps active and legacy announcements visible', () => {
    const items = [{ title: 'Active', enabled: true }, { title: 'Legacy' }]

    expect(filterActiveAnnouncements(items, now)).toEqual(items)
  })

  it('hides announcements switched off by an editor', () => {
    expect(filterActiveAnnouncements([{ title: 'Off', enabled: false }], now)).toEqual([])
  })

  it('hides announcements at and after their deactivation time', () => {
    const items = [
      { title: 'Expired', deactivateAt: '2026-08-21T11:59:59.000Z' },
      { title: 'Ends now', deactivateAt: now.toISOString() },
      { title: 'Future', deactivateAt: '2026-08-22T12:00:00.000Z' },
    ]

    expect(filterActiveAnnouncements(items, now)).toEqual([items[2]])
  })
})
