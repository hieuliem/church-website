import { describe, expect, it } from 'vitest'

import { extractKPVReferences, getKPVDayMetadata } from '@/features/calendar/lib/kpvReadings'

describe('KPV reading sync', () => {
  it('extracts citations in liturgical order', () => {
    const references = extractKPVReferences({
      primary: {
        templates: [
          {
            units: [
              {
                options: [
                  {
                    isDefault: true,
                    contents: {
                      'reading/1': { ref: '1 Cr 4,1-5' },
                      'responsorial_psalm/1': { ref: 'Tv 36,3-4' },
                    },
                  },
                ],
              },
              { options: [{ contents: { 'gospel/1': { ref: 'Lc 5,33-39' } } }] },
            ],
          },
        ],
      },
    })

    expect(references).toEqual({
      reading1: ['1 Cr 4,1-5'],
      reading2: [],
      psalm: ['Tv 36,3-4'],
      gospel: ['Lc 5,33-39'],
    })
  })

  it('recognizes an even-year weekday and a proper feast', () => {
    const weekday = getKPVDayMetadata(
      { season: 'ordinary', seasonWeek: 22, weekday: 5, temporalDay: { code: 'ot-w22-friday' } },
      { primary: { setCode: 'ot-w22-friday-ii', matchedKey: 'ot-w22-friday' } },
    )
    expect(weekday).toMatchObject({ weekdayCycle: 'ii', cycle: 'year-II', rank: 'weekday' })

    const feast = getKPVDayMetadata(
      { season: 'ordinary', seasonWeek: 23, weekday: 2 },
      {
        primary: {
          celebrationCode: 'nativity-of-mary',
          celebration: {
            code: 'nativity-of-mary',
            color: 'white',
            name: 'Sinh Nhật Đức Trinh Nữ Ma-ri-a',
            rank: 'feast',
          },
        },
      },
    )
    expect(feast).toMatchObject({ calendarKey: 'nativity-of-mary', cycle: 'proper', rank: 'feast' })
  })
})
