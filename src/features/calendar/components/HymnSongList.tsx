'use client'

import { FileText, Headphones, Music2 } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import type { Hymn, MassMoment } from '@/payload-types'

import { getHymnPDFInfo, getHymnPracticeHref, resolveHymnAudioSource } from '../lib/hymnAudio'
import { getSongMomentId, getSongMomentLabel } from '../lib/songMoment'

export type HymnSongEntry = {
  id?: string | null
  moment?: number | MassMoment | null
  hymn?: number | Hymn | null
}

type HymnSongListProps = {
  songs: HymnSongEntry[]
}

export function HymnSongList({ songs }: HymnSongListProps) {
  const pathname = usePathname()

  if (!songs.length) {
    return null
  }

  const returnPath =
    pathname && (pathname === '/' || pathname.startsWith('/ministries/')) ? pathname : null

  return (
    <div className="mt-4 min-w-0 rounded-2xl border border-primary/10 bg-primary/[0.035] p-4 sm:p-5">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-primary">
        <Music2 aria-hidden="true" className="h-4 w-4" /> Thánh ca đã chọn
      </p>

      <ol className="mt-3 divide-y divide-primary/10">
        {songs.map((song) => {
          const hymn = song.hymn && typeof song.hymn === 'object' ? song.hymn : null
          const hymnTitle = hymn?.title ?? 'Thánh Ca'
          const songKey = song.id ?? `${getSongMomentId(song.moment) ?? 'moment'}-${hymnTitle}`
          const audio = resolveHymnAudioSource(hymn)
          const pdf = getHymnPDFInfo(hymn)
          const basePracticeHref = audio ? getHymnPracticeHref(hymn) : null
          const practiceHref =
            basePracticeHref && returnPath
              ? `${basePracticeHref}?from=${encodeURIComponent(returnPath)}`
              : basePracticeHref
          const hasPractice = Boolean(practiceHref)

          return (
            <li
              className="grid grid-cols-1 gap-y-1 py-3 sm:grid-cols-[minmax(0,11.5rem)_minmax(0,1fr)] sm:items-center sm:gap-x-4 sm:gap-y-0 sm:py-2.5 xl:grid-cols-[minmax(0,10.5rem)_minmax(0,1fr)] 2xl:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]"
              key={songKey}
            >
              <span className="min-w-0 break-words text-[11px] font-bold uppercase leading-tight tracking-[0.06em] text-primary/70 sm:text-xs">
                {getSongMomentLabel(song.moment) ?? 'Thánh ca'}
              </span>

              <span className="flex min-w-0 items-center justify-between gap-2.5 font-serif text-sm font-semibold leading-snug text-foreground sm:text-[15px]">
                {hasPractice && practiceHref ? (
                  <Link
                    className="min-w-0 break-words transition hover:text-primary hover:underline"
                    href={practiceHref}
                    title={hymnTitle}
                  >
                    {hymnTitle}
                  </Link>
                ) : (
                  <span className="min-w-0 break-words" title={hymnTitle}>
                    {hymnTitle}
                  </span>
                )}

                {hasPractice || pdf ? (
                  <span className="ml-auto inline-flex shrink-0 items-center gap-2 font-sans sm:gap-2.5">
                    {hasPractice && practiceHref ? (
                      <Link
                        aria-label={`Practice ${hymnTitle}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full text-primary transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        href={practiceHref}
                        title={`Practice ${hymnTitle}`}
                      >
                        <Headphones aria-hidden="true" className="h-4 w-4" />
                      </Link>
                    ) : null}

                    {pdf ? (
                      <a
                        aria-label={`Open PDF for ${hymnTitle}`}
                        className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-primary hover:underline sm:text-[13px]"
                        href={pdf.url}
                        rel="noreferrer"
                        target="_blank"
                      >
                        <FileText aria-hidden="true" className="h-3.5 w-3.5" /> PDF
                      </a>
                    ) : null}
                  </span>
                ) : null}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
