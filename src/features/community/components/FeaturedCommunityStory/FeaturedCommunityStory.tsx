import { ArrowUpRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'
import { cn } from '@/utilities/ui'

import type { CommunityStory } from '../../types'

export type FeaturedCommunityStoryProps = {
  story: CommunityStory
  className?: string
}

export function FeaturedCommunityStory({ story, className }: FeaturedCommunityStoryProps) {
  return (
    <article
      className={cn(
        'group relative isolate overflow-hidden rounded-[2rem] bg-neutral-950 text-white shadow-[0_35px_90px_-45px_rgba(0,0,0,0.75)]',
        className,
      )}
      data-featured-community-story
    >
      <div className="grid min-h-[640px] lg:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)]">
        <div className="relative min-h-[360px] overflow-hidden lg:min-h-full">
          {story.image ? (
            <Image
              src={story.image.url}
              alt={story.image.alt}
              fill
              sizes="(max-width: 1023px) 100vw, 58vw"
              className="object-cover transition-transform duration-700 ease-out motion-reduce:transition-none group-hover:scale-[1.035]"
            />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(218,179,93,0.35),transparent_30%),linear-gradient(135deg,#58634d_0%,#1c241d_48%,#080a09_100%)]" />
          )}

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/15 lg:bg-gradient-to-r lg:from-transparent lg:via-black/10 lg:to-black/75"
          />

          <div className="absolute bottom-0 left-0 right-0 p-7 lg:hidden">
            <p className="max-w-md font-serif text-2xl font-semibold leading-tight">
              Every ordinary act of service becomes part of the parish story.
            </p>
          </div>
        </div>

        <div className="relative flex flex-col justify-center overflow-hidden p-8 sm:p-10 lg:p-14 xl:p-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-20 font-serif text-[18rem] leading-none text-white/[0.025]"
          >
            +
          </div>

          <div className="relative">
            <EditorialEyebrow tone="inverse">{story.eyebrow}</EditorialEyebrow>

            <EditorialHeading as="h3" className="mt-5 max-w-[13ch]" size="xl" tone="inverse">
              {story.title}
            </EditorialHeading>

            <SectionDivider className="mt-8" ornament variant="celebration" />

            <p className="mt-8 max-w-xl text-pretty text-base leading-7 text-white/70 sm:text-lg sm:leading-8">
              {story.description}
            </p>

            <Link
              className="mt-10 inline-flex w-fit items-center gap-2 border-b border-accent/45 pb-1 text-sm font-semibold uppercase tracking-[0.14em] text-accent transition-colors duration-300 hover:border-accent motion-reduce:transition-none"
              href={story.href}
            >
              {story.ctaLabel}

              <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
