import { describe, expect, it } from 'vitest'
import { PDFDocument } from 'pdf-lib'

import { mergePdfs } from '@/collections/CalendarHymnSets/mergePdfs'
import { getSongbookFilename } from '@/features/calendar/songbookFilename'

describe('mergePdfs', () => {
  it('combines documents in input order', async () => {
    const first = await PDFDocument.create()
    first.addPage([210, 297])
    const second = await PDFDocument.create()
    second.addPage([300, 400])

    const merged = await PDFDocument.load(
      await mergePdfs([await first.save(), await second.save()]),
    )

    expect(merged.getPageCount()).toBe(2)
    expect(merged.getPage(0).getWidth()).toBe(210)
    expect(merged.getPage(1).getWidth()).toBe(300)
  })

  it('rejects an empty selection', async () => {
    await expect(mergePdfs([])).rejects.toThrow('No hymn PDFs were provided.')
  })

  it('uses the supplied filename and adds the PDF extension', () => {
    expect(getSongbookFilename('Seraphim Songbook', 'fallback.pdf')).toBe('Seraphim Songbook.pdf')
    expect(getSongbookFilename('', 'fallback.pdf')).toBe('fallback.pdf')
  })

  it('rejects unsafe output filenames', () => {
    expect(() => getSongbookFilename('../songbook', 'fallback.pdf')).toThrow(
      'Use a filename of at most 180 characters',
    )
  })
})
