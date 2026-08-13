import Image from 'next/image'
import Link from 'next/link'

import { EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'

import type { MinistryGroup } from '../types'

export type MinistryGroupGalleryProps = {
  groups: MinistryGroup[]
}

export function MinistryGroupGallery({ groups }: MinistryGroupGalleryProps) {
  if (groups.length === 0) {
    return null
  }

  return (
    <section aria-labelledby="parish-groups-heading" className="mt-20 lg:mt-24">
      <div className="mx-auto max-w-3xl text-center">
        <EditorialEyebrow align="center">Parish Groups</EditorialEyebrow>

        <EditorialHeading
          as="h2"
          id="parish-groups-heading"
          align="center"
          className="mt-4"
          size="lg"
        >
          Cùng nhau sống đức tin.
        </EditorialHeading>

        <SectionDivider align="center" className="mt-7" width="sm" />

        <p className="mt-7 text-pretty text-lg leading-8 text-muted-foreground">
          Khám phá các hội đoàn đang cùng nhau cầu nguyện, phục vụ, học hỏi và xây dựng đời sống
          giáo xứ.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {groups.map((group) => (
          <Link
            aria-label={`Learn more about ${group.title}`}
            className="group overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 motion-reduce:transition-none"
            href={`/ministries/${group.slug}`}
            key={group.id}
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-muted">
              <Image
                src={group.image.url}
                alt={group.image.alt}
                fill
                sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
              />

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent"
              />
            </div>

            <div className="flex min-h-14 items-center justify-center px-4 py-3 text-center">
              <h3 className="whitespace-nowrap font-serif text-[clamp(0.875rem,1.2vw,1.125rem)] font-semibold leading-none tracking-[-0.015em] text-foreground">
                {group.title}
              </h3>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
