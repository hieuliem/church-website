import type { Metadata } from 'next'
import Link from 'next/link'
import { unstable_cache } from 'next/cache'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, BookOpen } from 'lucide-react'

import { EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'
import { getLiturgicalDayByReadingReference } from '@/features/calendar'
import {
  extractMTGHNReadingReferences,
  type ReadingReferences,
} from '@/features/calendar/lib/extractReadingReferences'
import type { ReadingCycle } from '@/features/calendar/lib/readingReference'
import {
  captureReadingReference,
  getStoredReadingReference,
  type StoredReadingReference,
} from '@/features/calendar/readingReferenceStore'
import { SiteContainer } from '@/shared/components'

export const revalidate = 3600

// Generate each reference once on first visit, then reuse its rendered response.
export function generateStaticParams() {
  return []
}

type PageProps = {
  params: Promise<{ celebration: string; cycle: string }>
}

type KTCReading = {
  INDEXING?: string
  INDEXING_2?: string
}

type KTCReadingOption = {
  date_info?: {
    daily_title?: string
    main_title?: string
    sub_title?: string
  }
  gospel?: KTCReading[]
  reading1?: KTCReading[]
  reading2?: KTCReading[]
}

const KTC_READINGS_URL = 'https://ktcgkpv.org/readings/mass-reading'
const MTGHN_URL = 'https://menthanhgiahanoi.org'
const readingCycles: ReadingCycle[] = ['proper', 'year-a', 'year-b', 'year-c', 'year-I', 'year-II']

function parseReadingCycle(value: string): ReadingCycle | null {
  return readingCycles.includes(value as ReadingCycle) ? (value as ReadingCycle) : null
}

function formatReadingCycle(cycle: ReadingCycle): string {
  if (cycle === 'proper') return 'Proper readings'
  return `Year ${cycle.replace('year-', '').toUpperCase()}`
}

function normalizeTitle(value: string | null | undefined) {
  return (value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function slugifyVietnamese(value: string) {
  return value
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function titleTokens(value: string | null | undefined) {
  const ignored = new Set(['chua', 'le', 'mua', 'ngay', 'nhat', 'tuan'])
  return new Set(
    normalizeTitle(value)
      .split(' ')
      .filter((token) => token && !ignored.has(token)),
  )
}

function optionTitle(option: KTCReadingOption) {
  return [option.date_info?.daily_title, option.date_info?.main_title, option.date_info?.sub_title]
    .filter(Boolean)
    .join(' ')
}

function selectReadingOption(options: KTCReadingOption[], liturgyTitle: string) {
  const expectedTokens = titleTokens(liturgyTitle)

  return options.reduce<{ option: KTCReadingOption | null; score: number }>(
    (best, option) => {
      const candidateTokens = titleTokens(optionTitle(option))
      const score = [...expectedTokens].filter((token) => candidateTokens.has(token)).length
      return score > best.score ? { option, score } : best
    },
    { option: options.length === 1 ? options[0] : null, score: 0 },
  ).option
}

async function loadKTCReadingReferences(dateKey: string, liturgyTitle: string) {
  const [year, month, day] = dateKey.split('-').map(Number)

  try {
    const body = new URLSearchParams({
      day: String(day),
      month: String(month),
      seldate: dateKey,
      year: String(year),
    })
    const response = await fetch(KTC_READINGS_URL, {
      body,
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
      method: 'POST',
    })

    if (!response.ok) return null

    const payload = (await response.json()) as {
      data?: { mass_reading?: KTCReadingOption[] }
      success?: boolean
    }
    const options = payload.data?.mass_reading || []
    const selected = payload.success ? selectReadingOption(options, liturgyTitle) : null

    if (!selected) return null

    return {
      gospel: selected.gospel?.flatMap((reading) => reading.INDEXING || []) || [],
      psalm: selected.reading1?.flatMap((reading) => reading.INDEXING_2 || []) || [],
      reading1: selected.reading1?.flatMap((reading) => reading.INDEXING || []) || [],
      reading2: selected.reading2?.flatMap((reading) => reading.INDEXING || []) || [],
    } satisfies ReadingReferences
  } catch {
    return null
  }
}

const getCachedKTCReadingReferences = unstable_cache(loadKTCReadingReferences, ['ktcgkpv'], {
  revalidate: 86400,
})

async function loadMTGHNReadingsURL(liturgyTitle: string, sundayCycle?: string | null) {
  const baseSlug = slugifyVietnamese(liturgyTitle)
  const slugs = sundayCycle
    ? [`${baseSlug}-nam-${sundayCycle.toLowerCase()}`, baseSlug]
    : [baseSlug]
  for (const slug of slugs) {
    const url = `${MTGHN_URL}/events/${slug}/`

    try {
      const response = await fetch(url)
      if (!response.ok) continue

      const html = await response.text()
      return { references: extractMTGHNReadingReferences(html), url }
    } catch {
      // Try the next candidate and fall back to KTCGKPV when none resolve.
    }
  }

  return null
}

const getCachedMTGHNReadingsURL = unstable_cache(loadMTGHNReadingsURL, ['mtghn-readings'], {
  revalidate: 86400,
})

async function resolveLiturgy(params: PageProps['params']) {
  const { celebration, cycle } = await params
  const readingCycle = parseReadingCycle(cycle)

  if (!readingCycle) return { liturgy: null, readingCycle: null }

  const liturgy = await getLiturgicalDayByReadingReference(celebration, readingCycle)
  return { liturgy, readingCycle }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { liturgy, readingCycle } = await resolveLiturgy(params)

  return {
    title: liturgy
      ? `${liturgy.titleVietnamese} — Readings | Chứng Nhân`
      : 'Vietnamese Readings | Chứng Nhân',
    description: liturgy
      ? `Reusable reading references for ${liturgy.titleVietnamese}, ${formatReadingCycle(readingCycle!)}.`
      : 'Vietnamese Catholic Mass reading references.',
  }
}

export default async function VietnameseReadingsReferencePage({ params }: PageProps) {
  const { liturgy, readingCycle } = await resolveLiturgy(params)

  if (!liturgy || !readingCycle) notFound()

  let storedReference = await getStoredReadingReference(liturgy)
  let mtghnReadingsURL =
    storedReference?.sourceName === 'mtghn'
      ? storedReference.sourceURL
      : storedReference?.alternateSourceURL || null

  if (!storedReference) {
    const referenceDate = liturgy.date.slice(0, 10)
    const [ktcReferences, mtghnResource] = await Promise.all([
      getCachedKTCReadingReferences(referenceDate, liturgy.titleVietnamese),
      getCachedMTGHNReadingsURL(liturgy.titleVietnamese, liturgy.sundayCycle),
    ])
    const capturedReferences = ktcReferences || mtghnResource?.references || null
    mtghnReadingsURL = mtghnResource?.url || null

    if (capturedReferences) {
      const capture: StoredReadingReference = ktcReferences
        ? {
            alternateSourceURL: mtghnReadingsURL,
            references: capturedReferences,
            sourceName: 'ktcgkpv',
            sourceURL: KTC_READINGS_URL,
          }
        : {
            alternateSourceURL: KTC_READINGS_URL,
            references: capturedReferences,
            sourceName: 'mtghn',
            sourceURL: mtghnReadingsURL!,
          }

      storedReference = await captureReadingReference({ ...capture, liturgy })
    }
  }

  const references = storedReference?.references || null
  const readings = references
    ? [
        { citation: references.reading1, label: 'Bài đọc I' },
        { citation: references.psalm, label: 'Đáp ca' },
        { citation: references.reading2, label: 'Bài đọc II' },
        { citation: references.gospel, label: 'Tin Mừng' },
      ].filter((reading) => reading.citation.length > 0)
    : []

  return (
    <main>
      <section className="bg-primary py-16 text-primary-foreground sm:py-20 lg:py-24">
        <SiteContainer>
          <Link
            href="/calendar"
            className="inline-flex items-center gap-2 text-sm font-semibold text-white/75 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" strokeWidth={1.7} />
            Back to Calendar
          </Link>
          <div className="mt-10 max-w-4xl">
            <EditorialEyebrow tone="inverse">Vietnamese Readings Reference</EditorialEyebrow>
            <EditorialHeading as="h1" className="mt-5" size="xl" tone="inverse">
              {liturgy.titleVietnamese}
            </EditorialHeading>
            <SectionDivider className="mt-7" ornament variant="celebration" />
            <p className="mt-7 text-lg leading-8 text-white/75">
              {formatReadingCycle(readingCycle)} · Reusable liturgical reference
            </p>
          </div>
        </SiteContainer>
      </section>

      <section aria-labelledby="reading-list-heading" className="py-16 sm:py-20 lg:py-24">
        <SiteContainer>
          <div className="mx-auto max-w-4xl">
            <EditorialEyebrow>Prepare the Liturgy</EditorialEyebrow>
            <EditorialHeading as="h2" id="reading-list-heading" className="mt-4" size="lg">
              Bài đọc trong Thánh Lễ
            </EditorialHeading>
            <p className="mt-5 max-w-3xl leading-7 text-muted-foreground">
              These references identify the readings appointed for this celebration. Follow along in
              your Vietnamese Bible, or use the official KTCGKPV readings site for the complete
              translated text.
            </p>

            {readings.length > 0 ? (
              <div className="mt-10 grid gap-4 sm:grid-cols-2">
                {readings.map((reading) => (
                  <article
                    key={reading.label}
                    className="rounded-2xl border border-border bg-card p-6 shadow-sm"
                  >
                    <div className="flex items-start gap-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <BookOpen aria-hidden="true" className="h-5 w-5" strokeWidth={1.6} />
                      </span>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                          {reading.label}
                        </p>
                        <h3 className="mt-2 font-serif text-xl font-semibold text-foreground">
                          {reading.citation.join(' · ')}
                        </h3>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-10 rounded-2xl border border-dashed border-border bg-muted/30 p-7">
                <p className="font-serif text-xl font-semibold text-foreground">
                  Reading references are not available yet.
                </p>
                <p className="mt-3 leading-7 text-muted-foreground">
                  KTCGKPV publishes citation metadata within a limited date window. Please use the
                  source for the observed date
                  {mtghnReadingsURL
                    ? ', or use the dated Mến Thánh Giá Hà Nội resource below.'
                    : '.'}
                </p>
              </div>
            )}

            <div className="mt-10 rounded-2xl border border-primary/15 bg-primary/5 p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-foreground">
                Read the complete Vietnamese text
              </h2>
              <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
                The translation is provided by Nhóm Phiên Dịch Các Giờ Kinh Phụng Vụ. On their site,
                select the observed calendar date you are preparing.
              </p>
              <a
                href={liturgy.readingsURL || KTC_READINGS_URL}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 font-semibold text-primary-foreground shadow-sm transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Open KTCGKPV Readings
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.7} />
              </a>
              {mtghnReadingsURL ? (
                <a
                  href={mtghnReadingsURL}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-primary/20 bg-background px-6 py-3 font-semibold text-primary shadow-sm transition hover:-translate-y-0.5 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:ml-3"
                >
                  Read on Mến Thánh Giá Hà Nội
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.7} />
                </a>
              ) : null}
              <p className="mt-4 text-xs leading-5 text-muted-foreground">
                Citation metadata comes from KTCGKPV when available, with Mến Thánh Giá Hà Nội as
                the fallback. Scripture text remains on the source sites and is not reproduced here.
              </p>
            </div>
          </div>
        </SiteContainer>
      </section>
    </main>
  )
}
