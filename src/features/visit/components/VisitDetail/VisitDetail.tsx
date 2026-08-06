import { Church, Clock3, MapPin, UsersRound } from 'lucide-react'

import { EditorialEyebrow, EditorialHeading } from '@/design-system'
import { cn } from '@/utilities/ui'

import type { VisitDetailData, VisitDetailIcon } from '../../types'

export type VisitDetailProps = {
  detail: VisitDetailData
  className?: string
}

const icons: Record<VisitDetailIcon, typeof Church> = {
  church: Church,
  clock: Clock3,
  map: MapPin,
  users: UsersRound,
}

export function VisitDetail({ detail, className }: VisitDetailProps) {
  const Icon = icons[detail.icon]

  return (
    <article
      className={cn('group border-t border-border/70 py-7 sm:py-8', className)}
      data-visit-detail={detail.id}
    >
      <div className="grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)]">
        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-accent/25 bg-accent/[0.08] text-primary">
          <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.6} />
        </span>

        <div>
          <EditorialEyebrow>{detail.eyebrow}</EditorialEyebrow>

          <EditorialHeading as="h3" className="mt-3" size="sm">
            {detail.title}
          </EditorialHeading>

          <p className="mt-4 max-w-xl text-pretty text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
            {detail.description}
          </p>
        </div>
      </div>
    </article>
  )
}
