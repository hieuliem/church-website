import { PayloadImage as Image } from '@/components/Media/PayloadImage'

import type { Homepage, Media } from '@/payload-types'

import { PastorDailyHomilyCard } from './PastorDailyHomilyCard'
import { getLatestPastorHomily } from '../lib/getLatestPastorHomily'

type PastorWelcomeData = NonNullable<Homepage['pastorWelcome']>

type PastorWelcomeCardProps = {
  data?: PastorWelcomeData | null
}

function getPortrait(portrait: PastorWelcomeData['portrait']): Media | null {
  if (!portrait || typeof portrait === 'string' || typeof portrait === 'number') {
    return null
  }

  return portrait as Media
}

function getPortraitAlt(portrait: PastorWelcomeData['portrait'], pastorName: string): string {
  if (portrait && typeof portrait !== 'string' && typeof portrait !== 'number') {
    return (portrait as Media).alt || `Portrait of ${pastorName}`
  }

  return `Portrait of ${pastorName}`
}

export async function PastorWelcomeCard({ data }: PastorWelcomeCardProps) {
  if (data?.enabled === false) {
    return null
  }

  const eyebrow = data?.eyebrow ?? 'A Message From Our Pastor'
  const heading = data?.heading ?? 'Welcome to Our Parish Community'
  const pastorName = data?.pastorName ?? 'Antôn Đinh Minh Tiên, O.P.'
  const pastorTitle = data?.pastorTitle ?? 'Pastor'
  const message =
    data?.message ??
    'We warmly welcome you to Nhà Thờ Các Thánh Tử Đạo Việt Nam. May our parish be a place where you encounter Christ, grow in faith, and find a spiritual home.'

  const portrait = getPortrait(data?.portrait)
  const portraitAlt = getPortraitAlt(data?.portrait, pastorName)

  const latestHomily = await getLatestPastorHomily()

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="relative overflow-hidden bg-muted lg:aspect-[4/5]">
        {portrait?.url ? (
          <Image
            resource={portrait}
            src={portrait.url}
            alt={portraitAlt}
            width={portrait.width ?? 800}
            height={portrait.height ?? 1000}
            sizes="(max-width: 1024px) 100vw, 40vw"
            className="h-auto w-full object-top lg:absolute lg:inset-0 lg:h-full lg:object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/15 via-secondary to-accent/25 p-8 text-center">
            <p className="font-serif text-2xl font-semibold text-primary">Pastor portrait</p>
          </div>
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"
        />

        <div className="absolute inset-x-0 bottom-0 p-6 text-white">
          <p className="font-serif text-2xl font-semibold">{pastorName}</p>

          <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
            {pastorTitle}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-8">
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            {eyebrow}
          </p>
        )}

        <h2 className="mt-3 font-serif text-2xl font-semibold leading-tight text-foreground sm:text-3xl">
          {heading}
        </h2>

        <div aria-hidden="true" className="mt-5 h-1 w-16 rounded-full bg-accent" />

        <blockquote className="mt-5">
          <p className="text-pretty leading-7 text-muted-foreground">“{message}”</p>
        </blockquote>

        <PastorDailyHomilyCard homily={latestHomily} />

        {/* {actionLabel && actionURL && (
          <div className="mt-auto pt-7">
            <Link
              href={actionURL}
              className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {actionLabel}
            </Link>
          </div>
        )} */}
      </div>
    </article>
  )
}
