import type { Metadata } from 'next'
import Link from 'next/link'
import configPromise from '@payload-config'
import { ArrowRight, Download, FileText } from 'lucide-react'
import { getPayload } from 'payload'

import { EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'
import { safeLoad } from '@/lib/safe-loader'
import type { Bulletin, Homepage, Media } from '@/payload-types'
import { SiteContainer } from '@/shared/components'

export const metadata: Metadata = {
  title: 'Weekly Bulletin | Chứng Nhân',
  description:
    'Read or download the latest weekly bulletin from Vietnamese Martyrs Church in Richmond, Virginia.',
}

type BulletinData = NonNullable<NonNullable<Homepage['parishInformation']>['bulletin']>

function getBulletinURL(file: BulletinData['file'] | Bulletin['file']): string | null {
  if (!file || typeof file === 'string' || typeof file === 'number') {
    return null
  }

  return (file as Media).url ?? null
}

function formatIssueDate(value?: string | null): string | null {
  if (!value) {
    return null
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

async function getBulletinsPageData() {
  const payload = await getPayload({ config: configPromise })

  const [homepage, archive] = await Promise.all([
    safeLoad(
      () =>
        payload.findGlobal({
          slug: 'homepage',
          depth: 1,
        }),
      'BulletinsPageHomepage',
    ),
    safeLoad(
      () =>
        payload.find({
          collection: 'bulletins',
          depth: 1,
          draft: false,
          limit: 100,
          overrideAccess: false,
          pagination: false,
          sort: '-issueDate',
        }),
      'BulletinsPageArchive',
    ),
  ])

  return {
    homepageBulletin: homepage?.parishInformation?.bulletin,
    archiveBulletins: archive?.docs ?? [],
  }
}

type BulletinsPageProps = {
  searchParams: Promise<{
    issue?: string
  }>
}

export default async function BulletinsPage({ searchParams }: BulletinsPageProps) {
  const { issue } = await searchParams
  const { homepageBulletin, archiveBulletins } = await getBulletinsPageData()
  const homepageBulletinURL = getBulletinURL(homepageBulletin?.file)
  const newestArchiveBulletin = archiveBulletins[0]
  const requestedBulletin = issue
    ? archiveBulletins.find((archiveBulletin) => String(archiveBulletin.id) === issue)
    : null

  const selectedArchiveBulletin =
    requestedBulletin || (!homepageBulletinURL ? newestArchiveBulletin : null)

  const usesHomepageBulletin = Boolean(homepageBulletinURL) && !selectedArchiveBulletin

  const bulletinURL =
    (selectedArchiveBulletin ? getBulletinURL(selectedArchiveBulletin.file) : null) ||
    homepageBulletinURL

  const title = usesHomepageBulletin
    ? homepageBulletin?.title || 'Latest Parish Bulletin'
    : selectedArchiveBulletin?.title || 'Latest Parish Bulletin'

  const issueDate = formatIssueDate(
    usesHomepageBulletin ? homepageBulletin?.issueDate : selectedArchiveBulletin?.issueDate,
  )

  const summary = usesHomepageBulletin
    ? homepageBulletin?.summary
    : selectedArchiveBulletin?.summary

  const archive = archiveBulletins.filter((archiveBulletin) => {
    const archiveURL = getBulletinURL(archiveBulletin.file)

    return archiveURL !== homepageBulletinURL && archiveBulletin.id !== selectedArchiveBulletin?.id
  })

  return (
    <main>
      <section
        aria-labelledby="bulletins-page-heading"
        className="relative isolate overflow-hidden bg-primary py-20 text-primary-foreground sm:py-24 lg:py-32"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(255,255,255,0.12),transparent_34%),linear-gradient(130deg,transparent_42%,rgba(0,0,0,0.2))]"
        />
        <SiteContainer className="relative">
          <div className="max-w-4xl">
            <EditorialEyebrow tone="inverse">Parish Life</EditorialEyebrow>
            <EditorialHeading
              as="h1"
              id="bulletins-page-heading"
              className="mt-5 max-w-[12ch]"
              size="display"
              tone="inverse"
            >
              Weekly Bulletin
            </EditorialHeading>
            <SectionDivider className="mt-8" ornament variant="celebration" />
            <p className="mt-8 max-w-2xl text-pretty text-lg leading-8 text-white/75 sm:text-xl sm:leading-9">
              Carry the life of the parish into your week through announcements, liturgical notes,
              ministry news, and opportunities to gather.
            </p>
          </div>
        </SiteContainer>
      </section>

      <section aria-labelledby="latest-bulletin-heading" className="py-20 sm:py-24 lg:py-32">
        <SiteContainer>
          <div className="mx-auto max-w-3xl text-center">
            <EditorialEyebrow align="center">
              {usesHomepageBulletin ? homepageBulletin?.heading || 'This Week' : 'From the Archive'}
            </EditorialEyebrow>
            <EditorialHeading
              as="h2"
              id="latest-bulletin-heading"
              align="center"
              className="mt-4"
              size="xl"
            >
              {title}
            </EditorialHeading>
            <SectionDivider align="center" className="mt-7" width="sm" />

            {issueDate ? (
              <p className="mt-6 text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                {issueDate}
              </p>
            ) : null}

            {summary ? (
              <p className="mt-7 text-pretty text-lg leading-8 text-muted-foreground">{summary}</p>
            ) : null}
          </div>

          {bulletinURL ? (
            <div className="mx-auto mt-12 max-w-5xl">
              <div className="hidden overflow-hidden rounded-2xl border border-border bg-muted/20 shadow-xl sm:block">
                <iframe
                  src={`${bulletinURL}#view=FitH&toolbar=1&navpanes=0`}
                  title={title}
                  loading="lazy"
                  className="h-[760px] w-full lg:h-[900px]"
                />
              </div>

              <div className="rounded-2xl border border-border bg-muted/35 p-7 text-center sm:mt-8 sm:border-0 sm:bg-transparent sm:p-0">
                <a
                  href={bulletinURL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-primary px-7 py-3 font-semibold text-primary-foreground shadow-sm transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <Download aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                  {usesHomepageBulletin
                    ? homepageBulletin?.buttonLabel || 'Open Bulletin'
                    : 'Open Bulletin'}
                </a>
                <p className="mt-4 text-sm leading-6 text-muted-foreground sm:hidden">
                  The bulletin opens in your phone’s PDF viewer for easier reading.
                </p>
              </div>
            </div>
          ) : (
            <div className="mx-auto mt-12 max-w-3xl rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-14 text-center">
              <FileText
                aria-hidden="true"
                className="mx-auto h-8 w-8 text-primary"
                strokeWidth={1.5}
              />
              <p className="mt-5 font-serif text-2xl font-semibold text-foreground">
                This week’s bulletin is being prepared.
              </p>
              <p className="mx-auto mt-3 max-w-xl leading-7 text-muted-foreground">
                Please return soon, or continue to parish reflections and recent community stories.
              </p>
            </div>
          )}

          <div className="mt-20 border-t border-border pt-16 sm:mt-24 sm:pt-20">
            <div className="mx-auto max-w-3xl text-center">
              <EditorialEyebrow align="center">Previous Issues</EditorialEyebrow>
              <EditorialHeading
                as="h2"
                id="bulletin-archive-heading"
                align="center"
                className="mt-4"
                size="lg"
              >
                Bulletin Archive
              </EditorialHeading>
              <SectionDivider align="center" className="mt-7" width="sm" />
            </div>

            {archive.length > 0 || (selectedArchiveBulletin && homepageBulletinURL) ? (
              <div
                aria-labelledby="bulletin-archive-heading"
                className="mx-auto mt-10 flex max-w-6xl gap-3 overflow-x-auto pb-4"
              >
                {selectedArchiveBulletin && homepageBulletinURL ? (
                  <Link
                    href="/bulletins#latest-bulletin-heading"
                    className="group flex min-h-28 w-56 shrink-0 flex-col justify-between rounded-xl border border-accent/50 bg-accent/10 p-4 text-left transition hover:-translate-y-0.5 hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                      Current Issue
                    </span>
                    <span className="mt-3 line-clamp-2 font-serif text-lg font-semibold leading-snug text-foreground">
                      {homepageBulletin?.title || 'Latest Parish Bulletin'}
                    </span>
                  </Link>
                ) : null}

                {archive.map((archiveBulletin) => (
                  <Link
                    href={`/bulletins?issue=${archiveBulletin.id}#latest-bulletin-heading`}
                    className="group flex min-h-28 w-56 shrink-0 flex-col justify-between rounded-xl border border-border bg-card p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    key={archiveBulletin.id}
                  >
                    <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      {formatIssueDate(archiveBulletin.issueDate)}
                    </span>
                    <span className="mt-3 line-clamp-2 font-serif text-lg font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
                      {archiveBulletin.title}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mx-auto mt-10 max-w-2xl rounded-2xl border border-dashed border-border bg-muted/25 px-6 py-10 text-center leading-7 text-muted-foreground">
                Previous bulletin issues will appear here as they are published.
              </p>
            )}
          </div>

          <div className="mx-auto mt-16 max-w-3xl border-t border-border pt-12 text-center sm:mt-20 sm:pt-16">
            <EditorialHeading as="h2" align="center" size="lg">
              Continue the Parish Story
            </EditorialHeading>
            <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground">
              Read reflections, homilies, and stories shared by the CHỨNG NHÂN community.
            </p>
            <Link
              href="/posts"
              className="mt-8 inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
            >
              Browse Reflections
              <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </div>
        </SiteContainer>
      </section>
    </main>
  )
}
