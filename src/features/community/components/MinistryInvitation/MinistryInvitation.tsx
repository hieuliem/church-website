import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { EditorialEyebrow, EditorialHeading } from '@/design-system'
import { cn } from '@/utilities/ui'

import type { MinistryInvitation as MinistryInvitationData } from '../../types'

export type MinistryInvitationProps = {
  ministry: MinistryInvitationData
  className?: string
  showLink?: boolean
}

export function MinistryInvitation({
  ministry,
  className,
  showLink = true,
}: MinistryInvitationProps) {
  return (
    <article
      className={cn(
        'group relative isolate flex min-h-[480px] overflow-hidden rounded-[1.75rem] bg-muted',
        className,
      )}
      data-ministry-invitation={ministry.id}
    >
      {ministry.image ? (
        <Image
          src={ministry.image.url}
          alt={ministry.image.alt}
          fill
          sizes="(max-width: 767px) 100vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out motion-reduce:transition-none group-hover:scale-[1.04]"
        />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(255,255,255,0.34),transparent_27%),linear-gradient(145deg,#c2b58f_0%,#7d8767_48%,#293229_100%)]" />
      )}

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/5"
      />

      <div className="relative mt-auto w-full p-7 sm:p-8">
        <EditorialEyebrow tone="inverse">{ministry.eyebrow}</EditorialEyebrow>

        <EditorialHeading as="h3" className="mt-4 max-w-[14ch]" size="md" tone="inverse">
          {ministry.title}
        </EditorialHeading>

        <p className="mt-5 max-w-md text-pretty text-sm leading-6 text-white/70 sm:text-base sm:leading-7">
          {ministry.description}
        </p>

        {showLink ? (
          <Link
            className="mt-7 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-accent transition-[gap] duration-300 group-hover:gap-3 motion-reduce:transition-none"
            href={ministry.href}
          >
            {ministry.ctaLabel}

            <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        ) : null}
      </div>
    </article>
  )
}
