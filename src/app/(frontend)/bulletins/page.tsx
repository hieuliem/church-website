import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Download, FileText } from 'lucide-react'

import { EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'
import { getFolderBulletins } from '@/features/bulletins'
import type { BulletinColor } from '@/features/bulletins/lib/getBulletinColor'
import { SiteContainer } from '@/shared/components'

export const metadata: Metadata = {
  title: 'Weekly Bulletin | Chứng Nhân',
  description:
    'Read or download the latest weekly bulletin from Vietnamese Martyrs Church in Richmond, Virginia.',
}

export const dynamic = 'force-dynamic'

const bulletinCoverThemes: Record<
  BulletinColor,
  { cover: string; accent: string; secondary: string }
> = {
  blue: {
    cover:
      'bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.16),transparent_28%),linear-gradient(145deg,#214d77_0%,#123453_55%,#09243d_100%)] text-white',
    accent: 'text-accent',
    secondary: 'text-white/65',
  },
  green: {
    cover:
      'bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.15),transparent_28%),linear-gradient(145deg,#397359_0%,#1d563d_55%,#0d3527_100%)] text-white',
    accent: 'text-[#e2c47a]',
    secondary: 'text-white/65',
  },
  red: {
    cover:
      'bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.14),transparent_28%),linear-gradient(145deg,#9c3c3b_0%,#732425_55%,#471416_100%)] text-white',
    accent: 'text-[#f0cf8b]',
    secondary: 'text-white/65',
  },
  violet: {
    cover:
      'bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.14),transparent_28%),linear-gradient(145deg,#765386_0%,#543660_55%,#35203e_100%)] text-white',
    accent: 'text-[#e4c980]',
    secondary: 'text-white/65',
  },
  rose: {
    cover:
      'bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.2),transparent_28%),linear-gradient(145deg,#c98493_0%,#a85e72_55%,#72394d_100%)] text-white',
    accent: 'text-[#f5dfaa]',
    secondary: 'text-white/70',
  },
  white: {
    cover:
      'bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.9),transparent_30%),linear-gradient(145deg,#fffdf5_0%,#eee5ce_58%,#d8c7a4_100%)] text-[#31485c]',
    accent: 'text-[#9a762f]',
    secondary: 'text-[#31485c]/65',
  },
  gold: {
    cover:
      'bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.38),transparent_28%),linear-gradient(145deg,#e1c16f_0%,#b88c35_55%,#78551d_100%)] text-[#281d0a]',
    accent: 'text-[#65420e]',
    secondary: 'text-[#281d0a]/65',
  },
}

type BulletinsPageProps = {
  searchParams: Promise<{
    issue?: string
  }>
}

export default async function BulletinsPage({ searchParams }: BulletinsPageProps) {
  const { issue } = await searchParams
  const bulletins = await getFolderBulletins(10)
  const latestBulletin = bulletins[0]
  const requestedIssue = issue ? Number.parseInt(issue, 10) : null
  const selectedBulletin =
    bulletins.find((bulletin) => bulletin.issueNumber === requestedIssue) || latestBulletin
  const isCurrentIssue = selectedBulletin?.id === latestBulletin?.id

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
              {isCurrentIssue ? 'Current Issue' : 'From the Archive'}
            </EditorialEyebrow>
            <EditorialHeading
              as="h2"
              id="latest-bulletin-heading"
              align="center"
              className="mt-4"
              size="xl"
            >
              {selectedBulletin?.title || 'Latest Parish Bulletin'}
            </EditorialHeading>
            <SectionDivider align="center" className="mt-7" width="sm" />
          </div>

          {selectedBulletin ? (
            <div className="mx-auto mt-12 max-w-6xl">
              <div className="hidden overflow-hidden rounded-2xl border border-border bg-muted/20 shadow-xl sm:block">
                <iframe
                  src={`${selectedBulletin.url}#view=FitH&toolbar=1&navpanes=0`}
                  title={selectedBulletin.title}
                  loading="lazy"
                  className="h-[820px] w-full lg:h-[980px]"
                />
              </div>

              <div className="rounded-2xl border border-border bg-muted/35 p-7 text-center sm:mt-8 sm:border-0 sm:bg-transparent sm:p-0">
                <a
                  href={selectedBulletin.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-primary px-7 py-3 font-semibold text-primary-foreground shadow-sm transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <Download aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                  Open Bulletin {selectedBulletin.issueNumber}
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
                New issues will appear here after they are uploaded to the bulletins Media folder.
              </p>
            </div>
          )}

          <div className="mt-20 border-t border-border pt-16 sm:mt-24 sm:pt-20">
            <div className="mx-auto max-w-3xl text-center">
              <EditorialEyebrow align="center">Latest Issues</EditorialEyebrow>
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

            {bulletins.length > 0 ? (
              <div
                aria-labelledby="bulletin-archive-heading"
                className="mx-auto mt-10 flex max-w-6xl gap-4 overflow-x-auto pb-5"
              >
                {bulletins.map((bulletin, index) => {
                  const selected = bulletin.id === selectedBulletin?.id
                  const theme = bulletinCoverThemes[bulletin.color]

                  return (
                    <Link
                      aria-current={selected ? 'page' : undefined}
                      href={`/bulletins?issue=${bulletin.issueNumber}#latest-bulletin-heading`}
                      className={`group w-44 shrink-0 overflow-hidden rounded-2xl border text-left transition duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 ${
                        selected
                          ? 'border-accent/70 bg-accent/10 shadow-lg'
                          : 'border-border bg-card shadow-sm hover:border-primary/40 hover:shadow-lg'
                      }`}
                      key={bulletin.id}
                    >
                      <span
                        className={`relative flex aspect-[4/5] flex-col items-center justify-between overflow-hidden px-4 py-5 text-center ${theme.cover}`}
                      >
                        <span
                          aria-hidden="true"
                          className="absolute -right-7 -top-8 font-serif text-[8rem] leading-none text-white/[0.045]"
                        >
                          †
                        </span>
                        <span
                          className={`relative text-[0.62rem] font-semibold uppercase tracking-[0.2em] ${theme.secondary}`}
                        >
                          Chứng Nhân
                        </span>
                        <span className="relative flex flex-col items-center">
                          <FileText
                            aria-hidden="true"
                            className={`h-6 w-6 ${theme.accent}`}
                            strokeWidth={1.4}
                          />
                          <span
                            className={`mt-4 text-[0.62rem] font-semibold uppercase tracking-[0.18em] ${theme.secondary}`}
                          >
                            Weekly Bulletin
                          </span>
                          <span className="mt-1 font-serif text-5xl font-semibold leading-none tracking-[-0.04em]">
                            {bulletin.issueNumber}
                          </span>
                        </span>
                        <span
                          className={`relative text-[0.58rem] font-medium uppercase tracking-[0.16em] ${theme.secondary}`}
                        >
                          Richmond, Virginia
                        </span>
                      </span>

                      <span className="flex min-h-16 flex-col justify-center border-t border-border/70 px-4 py-3">
                        <span
                          className={`text-[0.62rem] font-semibold uppercase tracking-[0.14em] ${
                            index === 0 ? 'text-primary' : 'text-muted-foreground'
                          }`}
                        >
                          {index === 0 ? 'Current Issue' : 'Previous Issue'}
                        </span>
                        <span className="mt-1 font-serif text-base font-semibold text-foreground transition-colors group-hover:text-primary">
                          Bulletin {bulletin.issueNumber}
                        </span>
                      </span>
                    </Link>
                  )
                })}
              </div>
            ) : (
              <p className="mx-auto mt-10 max-w-2xl rounded-2xl border border-dashed border-border bg-muted/25 px-6 py-10 text-center leading-7 text-muted-foreground">
                The latest ten bulletin issues will appear here as PDFs are uploaded.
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
