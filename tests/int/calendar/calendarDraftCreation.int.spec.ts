import { getPayload } from 'payload'
import { describe, expect, it } from 'vitest'

import config from '@/payload.config'

describe('calendar Admin draft creation', () => {
  it.each(['parish-events', 'liturgical-days'] as const)(
    'allows Payload to initialize an empty %s autosave draft',
    async (collection) => {
      const payload = await getPayload({ config })
      let documentID: number | string | undefined

      try {
        const document = await payload.create({
          collection,
          data: {} as never,
          depth: 0,
          draft: true,
        })
        documentID = document.id

        expect(document.id).toBeDefined()
        expect(document._status).toBe('draft')
      } finally {
        if (documentID !== undefined) {
          await payload.delete({ collection, id: documentID })
        }
      }
    },
    15_000,
  )
})
