'use client'

import { ArrowLeft, ArrowUpRight, Download, FileText, Music2 } from 'lucide-react'
import Link from 'next/link'

import { EditorialEyebrow, EditorialHeading } from '@/design-system'
import type { ResolvedHymnAudio } from '@/features/calendar/lib/hymnAudio'
import { SiteContainer } from '@/shared/components'

type HymnPracticeViewProps = {
  title: string
  firstBriefVerse?: string | null
  momentLabel?: string | null
  authors: string[]
  audio: ResolvedHymnAudio | null
  pdf: {
    url: string
    filename: string | null
  } | null
}

export function HymnPracticeView({
  title,
  firstBriefVerse,
  momentLabel,
  authors,
  audio,
  pdf,
}: HymnPracticeViewProps) {
  return (
    <main className="min-h-screen bg-muted/20 pb-16">
      <header className="border-b border-border/70 bg-background py-8 sm:py-10">
        <SiteContainer>
          <Link
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-primary transition hover:opacity-80"
            href="/calendar"
          >
            <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
            Back to Calendar
          </Link>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-3xl">
              {momentLabel ? <EditorialEyebrow>{momentLabel}</EditorialEyebrow> : null}

              <EditorialHeading as="h1" balance={false} className="mt-2" size="lg">
                {title}
              </EditorialHeading>

              {authors.length > 0 ? (
                <p className="mt-2 text-sm font-medium text-muted-foreground">
                  {authors.join(' · ')}
                </p>
              ) : null}

              {firstBriefVerse ? (
                <p className="mt-2 text-sm italic text-muted-foreground">“{firstBriefVerse}”</p>
              ) : null}
            </div>

            {pdf ? (
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <a
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-primary transition hover:bg-primary/10"
                  href={pdf.url}
                  rel="noreferrer"
                  target="_blank"
                >
                  <FileText aria-hidden="true" className="h-4 w-4" />
                  Open PDF
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </a>

                <a
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition hover:border-primary/40 hover:text-primary"
                  download={pdf.filename ?? undefined}
                  href={pdf.url}
                >
                  <Download aria-hidden="true" className="h-4 w-4" />
                  Download PDF
                </a>
              </div>
            ) : null}
          </div>
        </SiteContainer>
      </header>

      {/* Sticky Audio Player Bar on Top */}
      {audio ? (
        <div className="sticky top-0 z-20 border-b border-border/80 bg-background/95 shadow-xs backdrop-blur-md">
          <SiteContainer className="py-3.5">
            {audio.kind === 'audio' ? (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                  <Music2 aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span className="truncate">Practice Audio</span>
                </div>

                <audio
                  aria-label={`Practice audio for ${title}`}
                  className="h-10 w-full flex-1"
                  controls
                  preload="metadata"
                  src={audio.url}
                />

                {audio.isUploadedMedia ? (
                  <a
                    aria-label={`Download MP3 for ${title}`}
                    className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground transition hover:text-primary"
                    download={audio.filename ?? undefined}
                    href={audio.url}
                  >
                    <Download aria-hidden="true" className="h-3.5 w-3.5" />
                    MP3
                  </a>
                ) : null}
              </div>
            ) : audio.kind === 'youtube' ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative aspect-video w-full max-w-sm overflow-hidden rounded-xl bg-black">
                  <iframe
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="absolute inset-0 h-full w-full border-0"
                    src={audio.embedURL}
                    title={`Audio recording for ${title}`}
                  />
                </div>

                <a
                  className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-primary hover:underline"
                  href={audio.watchURL}
                  rel="noreferrer"
                  target="_blank"
                >
                  Open on YouTube
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                  This recording is currently linked externally on Google Drive.
                </p>

                <a
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-primary transition hover:bg-primary/10"
                  href={audio.url}
                  rel="noreferrer"
                  target="_blank"
                >
                  <Music2 aria-hidden="true" className="h-4 w-4" />
                  Open MP3 Link
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </SiteContainer>
        </div>
      ) : null}

      {/* Full-Height PDF Score Below */}
      <SiteContainer className="mt-6">
        {pdf ? (
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <iframe
              className="h-[calc(100vh-14rem)] min-h-[640px] w-full border-0 bg-white"
              src={`${pdf.url}#view=FitH`}
              title={`${title} PDF score`}
            />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 bg-muted/30 px-4 py-3 text-xs text-muted-foreground">
              <span>
                On some mobile browsers (like iOS Safari), inline PDF previews may show only page 1.
              </span>
              <a
                className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                href={pdf.url}
                rel="noreferrer"
                target="_blank"
              >
                Open full PDF
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card p-10 text-center">
            <p className="text-base text-muted-foreground">
              No PDF score is attached to this hymn yet.
            </p>
          </div>
        )}
      </SiteContainer>
    </main>
  )
}
