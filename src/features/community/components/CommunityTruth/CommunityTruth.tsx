import { EditorialEyebrow, SectionDivider } from '@/design-system'
import { cn } from '@/utilities/ui'

export type CommunityTruthProps = {
  children: string
  caption?: string
  className?: string
}

export function CommunityTruth({
  children,
  caption = 'Every prayer offered, every song lifted, every child guided, and every hand extended in service helps our parish become the living Body of Christ.',
  className,
}: CommunityTruthProps) {
  return (
    <figure
      className={cn(
        'relative isolate mx-auto max-w-6xl overflow-hidden px-4 py-20 text-center sm:px-8 sm:py-28 lg:py-36',
        className,
      )}
      data-community-truth
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-72 w-[min(90vw,64rem)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/[0.09] blur-3xl"
      />

      <EditorialEyebrow align="center" className="relative">
        Community in Action
      </EditorialEyebrow>

      <blockquote className="relative mx-auto mt-8 max-w-5xl">
        <span
          aria-hidden="true"
          className="absolute -top-10 left-1/2 -z-10 -translate-x-1/2 font-serif text-[9rem] leading-none text-accent/[0.12] sm:text-[12rem]"
        >
          “
        </span>

        <p className="text-balance font-serif text-4xl font-semibold leading-[1.12] tracking-[-0.035em] text-foreground sm:text-5xl lg:text-6xl xl:text-7xl">
          {children}
        </p>
      </blockquote>

      <SectionDivider align="center" className="mt-10" ornament variant="celebration" width="lg" />

      <figcaption className="mx-auto mt-8 max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
        {caption}
      </figcaption>
    </figure>
  )
}
