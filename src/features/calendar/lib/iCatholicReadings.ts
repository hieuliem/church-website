import type { ReadingReferences } from './extractReadingReferences'

export const ICATHOLIC_ORIGIN = 'https://i-catholic.org'

export function getICatholicReadingsURL(dateKey: string): string {
  const normalized = dateKey.trim().slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
    return `${ICATHOLIC_ORIGIN}/lich-phung-vu`
  }

  return `${ICATHOLIC_ORIGIN}/lich-phung-vu/${normalized}`
}

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))
}

function cleanText(value: string): string {
  return decodeHtmlEntities(value.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
}

function unique(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))]
}

function extractPrimaryMassSection(html: string): string {
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)
  const scope = mainMatch?.[1] ?? html

  // On days with optional memorials (multiple Masses), i-catholic.org wraps each Mass
  // in <details class="mass" ...> with the primary Mass marked `open`.
  const massBlocks = [
    ...scope.matchAll(/<details\b([^>]*class="[^"]*\bmass\b[^"]*"[^>]*)>([\s\S]*?)<\/details>/gi),
  ]

  if (massBlocks.length > 0) {
    const openBlock = massBlocks.find((match) => /\bopen\b/i.test(match[1] ?? ''))
    return openBlock?.[2] ?? massBlocks[0]?.[2] ?? scope
  }

  return scope
}

function normalizeHeadingLabel(heading: string): {
  isAlternate: boolean
  slot: keyof ReadingReferences | null
} {
  const normalized = heading.replace(/\s+/g, ' ').trim().toLowerCase()
  const isAlternate = normalized.startsWith('hoặc')
  const core = normalized.replace(/^hoặc\s*[·:•\-–—]?\s*/u, '').trim()

  if (core === 'bài đọc 1' || core === 'bài đọc i') {
    return { isAlternate, slot: 'reading1' }
  }
  if (core === 'đáp ca' || core === 'thánh vịnh đáp ca') {
    return { isAlternate, slot: 'psalm' }
  }
  if (core === 'bài đọc 2' || core === 'bài đọc ii') {
    return { isAlternate, slot: 'reading2' }
  }
  if (core === 'tin mừng') {
    return { isAlternate, slot: 'gospel' }
  }

  return { isAlternate, slot: null }
}

/**
 * Extracts primary Mass scripture citations from an i-catholic.org daily page
 * (`https://i-catholic.org/lich-phung-vu/YYYY-MM-DD`). Only citations are extracted;
 * scripture text is never stored.
 */
export function extractICatholicReferences(html: string): ReadingReferences | null {
  const section = extractPrimaryMassSection(html)
  const primary: ReadingReferences = {
    reading1: [],
    reading2: [],
    psalm: [],
    gospel: [],
  }
  const alternate: ReadingReferences = {
    reading1: [],
    reading2: [],
    psalm: [],
    gospel: [],
  }

  for (const headerMatch of section.matchAll(/<header\b[^>]*>([\s\S]*?)<\/header>/gi)) {
    const headerHTML = headerMatch[1] ?? ''
    const headingMatch = headerHTML.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/i)
    if (!headingMatch?.[1]) continue

    const { isAlternate, slot } = normalizeHeadingLabel(cleanText(headingMatch[1]))
    if (!slot) continue

    const afterHeading = headerHTML.slice((headingMatch.index ?? 0) + headingMatch[0].length)
    const citationMatch = afterHeading.match(/<(?:a|p)\b[^>]*>([\s\S]*?)<\/(?:a|p)>/i)
    if (!citationMatch?.[1]) continue

    const citation = cleanText(citationMatch[1])
    if (!citation) continue

    if (isAlternate) {
      alternate[slot].push(citation)
    } else {
      primary[slot].push(citation)
    }
  }

  const result: ReadingReferences = {
    reading1: unique(primary.reading1.length ? primary.reading1 : alternate.reading1).slice(0, 1),
    reading2: unique(primary.reading2.length ? primary.reading2 : alternate.reading2).slice(0, 1),
    psalm: unique(primary.psalm.length ? primary.psalm : alternate.psalm).slice(0, 1),
    gospel: unique(primary.gospel.length ? primary.gospel : alternate.gospel).slice(0, 1),
  }

  return result.reading1.length > 0 && result.gospel.length > 0 ? result : null
}
