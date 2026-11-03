import { describe, expect, it } from 'vitest'

import { resolveCalendarHymnSetGroup } from '@/collections/CalendarHymnSets'
import { formatLiturgicalDayTitleWithCycle } from '@/collections/LiturgicalDays'

describe('calendar hymn-set group assignment', () => {
  const seraphimManager = {
    role: 'hymns-manager' as const,
    managedCalendarGroup: 'seraphim',
  }

  it('defaults an empty create draft to the manager’s assigned calendar', () => {
    expect(resolveCalendarHymnSetGroup(undefined, seraphimManager)).toBe('seraphim')
  })

  describe('liturgical day titles with cycle', () => {
    it('appends the Sunday cycle after the celebration title', () => {
      expect(
        formatLiturgicalDayTitleWithCycle({
          sundayCycle: 'a',
          titleVietnamese: 'Chúa Nhật I Mùa Vọng',
        }),
      ).toBe('Chúa Nhật I Mùa Vọng - Year A')
    })

    it('appends the weekday cycle when there is no Sunday cycle', () => {
      expect(
        formatLiturgicalDayTitleWithCycle({
          titleVietnamese: 'Thứ Hai Tuần I',
          weekdayCycle: 'ii',
        }),
      ).toBe('Thứ Hai Tuần I - Year II')
    })

    it('leaves the celebration title unchanged when no cycle is assigned', () => {
      expect(
        formatLiturgicalDayTitleWithCycle({
          titleVietnamese: 'Lễ Trọng',
        }),
      ).toBe('Lễ Trọng')
    })
  })

  it('rejects assigning a hymn set to a different calendar', () => {
    expect(() => resolveCalendarHymnSetGroup('ave-maria', seraphimManager)).toThrow(
      'Hymns Managers may only manage song sets for their assigned calendar.',
    )
  })

  it('requires a calendar assignment for Hymns Managers', () => {
    expect(() => resolveCalendarHymnSetGroup(undefined, { role: 'hymns-manager' })).toThrow(
      'Assign a calendar group to this Hymns Manager before saving song sets.',
    )
  })
})
