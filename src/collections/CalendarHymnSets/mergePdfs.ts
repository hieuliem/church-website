import { PDFDocument } from 'pdf-lib'

export async function mergePdfs(sources: Uint8Array[]): Promise<Uint8Array> {
  if (!sources.length) {
    throw new Error('No hymn PDFs were provided.')
  }

  const mergedDocument = await PDFDocument.create()

  for (const source of sources) {
    const sourceDocument = await PDFDocument.load(source)
    const pages = await mergedDocument.copyPages(sourceDocument, sourceDocument.getPageIndices())
    for (const page of pages) mergedDocument.addPage(page)
  }

  return mergedDocument.save()
}
