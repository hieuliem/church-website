import { afterEach, describe, expect, it, vi } from 'vitest'

import { syncICatholicReadingsEndpoint } from '@/collections/LiturgicalDays/endpoints/syncICatholicReadings'
import {
  extractICatholicReferences,
  getICatholicReadingsURL,
} from '@/features/calendar/lib/iCatholicReadings'

describe('i-Catholic reading sync', () => {
  it('builds date-addressable i-catholic.org URLs', () => {
    expect(getICatholicReadingsURL('2027-06-06')).toBe(
      'https://i-catholic.org/lich-phung-vu/2027-06-06',
    )
    expect(getICatholicReadingsURL('invalid')).toBe('https://i-catholic.org/lich-phung-vu')
  })

  it('extracts Sunday citations while ignoring Gospel Acclamation and alternate readings', () => {
    const html = `
      <main>
        <section>
          <header>
            <h3>Bài đọc 1</h3>
            <a href="/kinh-thanh/kpv/sang-the/3"> St 3, 9-15 </a>
          </header>
          <header>
            <h3>Đáp ca</h3>
            <p>Tv 129, 1-2. 3-4ab. 4c-6. 7-8</p>
          </header>
          <header>
            <h3>Bài đọc 2</h3>
            <a href="/kinh-thanh/kpv/2-co-rin-to/4"> 2Cr 4,13 - 5,1 </a>
          </header>
          <header>
            <h3>Hoặc · Bài đọc 2</h3>
            <a href="/kinh-thanh/kpv/1-co-rin-to/5"> 1 Cr 5,6b-8 </a>
          </header>
          <header>
            <h3>Tung hô Tin Mừng</h3>
            <a href="/kinh-thanh/kpv/gio-an/14"> Ga 14,23 </a>
          </header>
          <header>
            <h3>Tin Mừng</h3>
            <a href="/kinh-thanh/kpv/mac-co/3"> Mc 3, 20-35 </a>
          </header>
          <header>
            <h3>Hoặc · Tin Mừng</h3>
            <a href="/kinh-thanh/kpv/lu-ca/24"> Lc 24,13-35 </a>
          </header>
        </section>
      </main>
    `

    expect(extractICatholicReferences(html)).toEqual({
      reading1: ['St 3, 9-15'],
      reading2: ['2Cr 4,13 - 5,1'],
      psalm: ['Tv 129, 1-2. 3-4ab. 4c-6. 7-8'],
      gospel: ['Mc 3, 20-35'],
    })
  })

  it('extracts only the open primary Mass when a day has optional memorial options', () => {
    const html = `
      <main>
        <details class="mass" open>
          <summary>Thứ Năm sau lễ Tro</summary>
          <header><h3>Ca nhập lễ</h3><p>x. Tv 54,17-20</p></header>
          <header><h3>Bài đọc 1</h3><a href="/x">Đnl 30,15-20</a></header>
          <header><h3>Đáp ca</h3><a href="/y">Tv 1,1-2.3.4 và 6</a></header>
          <header><h3>Tin Mừng</h3><a href="/z">Lc 9,22-25</a></header>
        </details>
        <details class="mass">
          <summary>Đức Mẹ Lộ Đức</summary>
          <header><h3>Bài đọc 1</h3><a href="/a">Is 66,10-14c</a></header>
          <header><h3>Tin Mừng</h3><a href="/b">Ga 2,1-11</a></header>
        </details>
      </main>
    `

    expect(extractICatholicReferences(html)).toEqual({
      reading1: ['Đnl 30,15-20'],
      reading2: [],
      psalm: ['Tv 1,1-2.3.4 và 6'],
      gospel: ['Lc 9,22-25'],
    })
  })

  it('syncs a date range from i-catholic.org and keys ReadingReferences to match LiturgicalDays', async () => {
    const fetchMock = vi.fn(async (input: string | URL | Request) => {
      const url = String(input)
      if (url.endsWith('/2027-05-23')) {
        return new Response(
          `<main>
            <header><h3>Bài đọc 1</h3><a>Đnl 4,32-34.39-40</a></header>
            <header><h3>Đáp ca</h3><p>Tv 32,4-5.6 và 9</p></header>
            <header><h3>Bài đọc 2</h3><a>Rm 8,14-17</a></header>
            <header><h3>Tin Mừng</h3><a>Mt 28,16-20</a></header>
          </main>`,
          { status: 200 },
        )
      }
      return new Response('Not found', { status: 404 })
    })
    vi.stubGlobal('fetch', fetchMock)

    const payload = {
      create: vi.fn().mockResolvedValue({}),
      find: vi
        .fn()
        // Existing liturgical-days in range (only 2027-05-23 exists; 2027-05-24 is missing)
        .mockResolvedValueOnce({
          docs: [
            {
              id: 201,
              date: '2027-05-23T12:00:00.000Z',
              liturgicalCalendarKey: 'most_holy_trinity',
              titleVietnamese: 'Lễ Chúa Ba Ngôi',
              rank: 'solemnity',
              sundayCycle: 'b',
              weekdayCycle: 'i',
              readingsURL: 'https://kpv.vn/liturgy/mass-readings?date=2027-05-23&mass=primary',
              _status: 'published',
            },
          ],
        })
        // Existing reading-references lookup
        .mockResolvedValueOnce({ docs: [] }),
      logger: { error: vi.fn() },
      update: vi.fn().mockResolvedValue({}),
    }

    const handler = syncICatholicReadingsEndpoint.handler as (req: never) => Promise<Response>
    const response = await handler({
      json: async () => ({ from: '2027-05-23', to: '2027-05-24' }),
      payload,
      user: { collection: 'users', role: 'administrator' },
    } as never)

    expect(response.status).toBe(200)
    const body = (await response.json()) as {
      daysUpdated: number
      failures: string[]
      referencesCreated: number
      skippedMissingDays: number
    }
    expect(body).toMatchObject({
      daysUpdated: 1,
      failures: [],
      referencesCreated: 1,
      skippedMissingDays: 1,
    })

    expect(payload.create).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'reading-references',
        data: expect.objectContaining({
          identityKey: 'most_holy_trinity:year-b',
          celebrationKey: 'most_holy_trinity',
          cycle: 'year-b',
          titleVietnamese: 'Lễ Chúa Ba Ngôi',
          sourceName: 'i-catholic',
          sourceURL: 'https://i-catholic.org/lich-phung-vu/2027-05-23',
        }),
      }),
    )
    expect(payload.update).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'liturgical-days',
        id: 201,
        draft: false,
        data: {
          readingsURL: 'https://i-catholic.org/lich-phung-vu/2027-05-23',
        },
      }),
    )
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})
