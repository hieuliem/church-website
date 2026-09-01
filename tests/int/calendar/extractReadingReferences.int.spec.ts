import { describe, expect, it } from 'vitest'

import { extractMTGHNReadingReferences } from '@/features/calendar/lib/extractReadingReferences'

describe('Mến Thánh Giá Hà Nội reading references', () => {
  it('extracts citations without copying the reading text', () => {
    const html = `
      <p><strong><span><span>Bài Ðọc I</span>: Is 5, 1-7</span></strong></p>
      <p>The full first reading must not be retained.</p>
      <p><strong><span><span>Ðáp Ca</span>: Tv 79, 9 và 12. 13-14</span></strong></p>
      <p><strong><span><span>Bài Ðọc II:</span>&nbsp;Pl 4, 6-9</span></strong></p>
      <p><strong><span><span>Phúc Âm</span>: Mt 21, 33-43</span></strong></p>
    `

    expect(extractMTGHNReadingReferences(html)).toEqual({
      gospel: ['Mt 21, 33-43'],
      psalm: ['Tv 79, 9 và 12. 13-14'],
      reading1: ['Is 5, 1-7'],
      reading2: ['Pl 4, 6-9'],
    })
  })
})
