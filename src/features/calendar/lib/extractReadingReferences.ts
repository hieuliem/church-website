export type ReadingReferences = {
  gospel: string[]
  psalm: string[]
  reading1: string[]
  reading2: string[]
}

function decodeHTMLText(value: string): string {
  return value
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&ndash;|&#8211;/gi, '–')
    .replace(/&mdash;|&#8212;/gi, '—')
}

export function extractMTGHNReadingReferences(html: string): ReadingReferences | null {
  const lines = decodeHTMLText(
    html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(?:div|h[1-6]|li|p)>/gi, '\n')
      .replace(/<[^>]+>/g, ''),
  )
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)

  const citation = (pattern: RegExp) => {
    const match = lines.map((line) => line.match(pattern)).find(Boolean)
    return match?.[1]?.trim() || null
  }
  const reading1 = citation(/^Bài\s+[ĐÐ]ọc\s+I\s*:\s*(.+)$/i)
  const psalm = citation(/^[ĐÐ]áp\s+Ca\s*:\s*(.+)$/i)
  const reading2 = citation(/^Bài\s+[ĐÐ]ọc\s+II\s*:\s*(.+)$/i)
  const gospel = citation(/^(?:Phúc Âm|Tin Mừng)\s*:\s*(.+)$/i)

  if (!reading1 && !psalm && !reading2 && !gospel) return null

  return {
    gospel: gospel ? [gospel] : [],
    psalm: psalm ? [psalm] : [],
    reading1: reading1 ? [reading1] : [],
    reading2: reading2 ? [reading2] : [],
  }
}
