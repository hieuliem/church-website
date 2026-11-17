export function getSongbookFilename(value: string | null | undefined, fallback: string): string {
  const filename = value?.trim() || fallback
  const pdfFilename = /\.pdf$/i.test(filename) ? filename : `${filename}.pdf`
  if (
    !filename ||
    pdfFilename.length > 180 ||
    /[/\\\u0000-\u001f]/.test(pdfFilename)
  ) {
    throw new Error('Use a filename of at most 180 characters without slashes or control characters.')
  }
  return pdfFilename
}
