import { describe, expect, it } from 'vitest'

import { getBulletinIssueNumber } from '@/features/bulletins/lib/getBulletinIssueNumber'
import { getBulletinColor } from '@/features/bulletins/lib/getBulletinColor'

describe('getBulletinIssueNumber', () => {
  it.each([
    ['807.pdf', 807],
    ['bulletin-806.pdf', 806],
    ['weekly-bulletin-805-final.pdf', 805],
    ['Bulletin 804.PDF', 804],
  ])('reads the issue number from %s', (filename, expected) => {
    expect(getBulletinIssueNumber(filename)).toBe(expected)
  })

  it.each(['bulletin.pdf', '807.jpg', 'bulletin-807-preview.png'])('ignores %s', (filename) => {
    expect(getBulletinIssueNumber(filename)).toBeNull()
  })
})

describe('getBulletinColor', () => {
  it.each([
    ['green', 'green'],
    ['RED', 'red'],
    [' purple ', 'violet'],
    ['pink', 'rose'],
    ['cream', 'white'],
    ['golden', 'gold'],
  ] as const)('maps %s to %s', (value, expected) => {
    expect(getBulletinColor(value)).toBe(expected)
  })

  it('uses blue when the field is empty or unrecognized', () => {
    expect(getBulletinColor(null)).toBe('blue')
    expect(getBulletinColor('unknown')).toBe('blue')
  })
})
