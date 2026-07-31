import Link from 'next/link'

import type { Homepage, Media } from '@/payload-types'
import { SiteContainer } from '@/shared/components'

type HomepageHeroProps = {
    hero?: Homepage['hero'] | null
}

function getMediaURL(media: Homepage['hero']['backgroundImage']): string | null {
    if (!media || typeof media === 'string' || typeof media === 'number') {
        return null
    }

    return (media as Media).url ?? null
}

export function HomepageHero({ hero }: HomepageHeroProps) {
    const eyebrow =
        hero?.eyebrow ??
        'Vietnamese Martyrs Church · Richmond, Virginia'

    const heading = hero?.heading ?? 'Welcome to Chứng Nhân'

    const subheading =
        hero?.subheading ??
        'A community of faith, worship, service, and fellowship in Richmond, Virginia.'

    const backgroundURL = getMediaURL(hero?.backgroundImage)

    const overlayStrength = Math.min(
        Math.max(hero?.overlayStrength ?? 55, 0),
        90,
    )

    const primaryLabel = hero?.primaryAction?.label ?? 'Watch Live'
    const primaryURL = hero?.primaryAction?.url ?? '/livestream'

    const secondaryLabel = hero?.secondaryAction?.label ?? 'Mass Times'
    const secondaryURL = hero?.secondaryAction?.url ?? '#mass-times'

    return (
        <section
            aria-labelledby="homepage-hero-heading"
            className="relative isolate min-h-[620px] overflow-hidden bg-primary"
        >
            {backgroundURL ? (
                <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                    style={{
                        backgroundImage: `url("${backgroundURL}")`,
                    }}
                />
            ) : (
                <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-slate-950"
                />
            )}

            <div
                aria-hidden="true"
                className="absolute inset-0 bg-black"
                style={{
                    opacity: overlayStrength / 100,
                }}
            />

            <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20"
            />

            <SiteContainer className="relative flex min-h-[620px] items-center py-20 sm:py-24 lg:py-32">
                <div className="max-w-3xl text-white">
                    {eyebrow ? (
                        <p className="mb-5 text-sm font-semibold uppercase tracking-[0.18em] text-white/80 sm:text-base">
                            {eyebrow}
                        </p>
                    ) : null}

                    <h1
                        id="homepage-hero-heading"
                        className="text-balance font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-7xl"
                    >
                        {heading}
                    </h1>

                    {subheading ? (
                        <p className="mt-6 max-w-2xl text-pretty text-lg leading-8 text-white/85 sm:text-xl">
                            {subheading}
                        </p>
                    ) : null}

                    <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                        {primaryLabel && primaryURL ? (
                            <Link
                                href={primaryURL}
                                className="inline-flex min-h-12 items-center justify-center rounded-md bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground shadow-lg transition hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                            >
                                {primaryLabel}
                            </Link>
                        ) : null}

                        {secondaryLabel && secondaryURL ? (
                            <Link
                                href={secondaryURL}
                                className="inline-flex min-h-12 items-center justify-center rounded-md border border-white/50 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                            >
                                {secondaryLabel}
                            </Link>
                        ) : null}
                    </div>
                </div>
            </SiteContainer>
        </section>
    )
}