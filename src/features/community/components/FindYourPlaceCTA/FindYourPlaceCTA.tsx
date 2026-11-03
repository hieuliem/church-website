import { ArrowUpRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'
import { cn } from '@/utilities/ui'
import ministriesCommunityMontage from '../../../../../public/images/ministries-community-montage.png'

export type FindYourPlaceCTAProps = {
  heading: string
  description: string
  href: string
  ctaLabel: string
  className?: string
}

export function FindYourPlaceCTA({
  heading,
  description,
  href,
  ctaLabel,
  className,
}: FindYourPlaceCTAProps) {
  return (
    <aside
      className={cn(
        'relative isolate overflow-hidden rounded-[2rem] border border-accent/20 bg-primary px-7 py-16 text-center text-primary-foreground shadow-sm dark:bg-[#173f57] sm:px-12 sm:py-20 lg:px-20',
        className,
      )}
      data-find-your-place
    >
      <Image
        alt=""
        aria-hidden="true"
        className="-z-20 object-cover object-center"
        fill
        sizes="100vw"
        src={ministriesCommunityMontage}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-primary/70 dark:bg-[#173f57]/80"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-64 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/20 blur-3xl"
      />

      <EditorialEyebrow align="center" tone="inverse">
        An Open Invitation
      </EditorialEyebrow>

      <EditorialHeading
        align="center"
        className="mx-auto mt-5 max-w-[15ch]"
        size="xl"
        tone="inverse"
      >
        {heading}
      </EditorialHeading>

      <SectionDivider align="center" className="mt-8" ornament variant="celebration" width="lg" />

      <p className="mx-auto mt-8 max-w-2xl text-pretty text-base leading-7 text-white/75 sm:text-lg sm:leading-8">
        {description}
      </p>

      <Link
        className="mt-10 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white px-6 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-primary transition-transform duration-300 hover:-translate-y-0.5 motion-reduce:transition-none dark:text-[#173f57]"
        href={href}
      >
        {ctaLabel}

        <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
      </Link>
    </aside>
  )
}
