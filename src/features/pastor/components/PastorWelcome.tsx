import Image from 'next/image'
import Link from 'next/link'

import type { Homepage, Media } from '@/payload-types'
import { SiteContainer } from '@/shared/components'

type PastorWelcomeData = NonNullable<Homepage['pastorWelcome']>

type PastorWelcomeProps = {
    data?: PastorWelcomeData | null
}

function getPortraitURL(
    portrait: PastorWelcomeData['portrait'],
): string | null {
    if (
        !portrait ||
        typeof portrait === 'string' ||
        typeof portrait === 'number'
    ) {
        return null
    }

    return (portrait as Media).url ?? null
}

function getPortraitAlt(
    portrait: PastorWelcomeData['portrait'],
    pastorName: string,
): string {
    if (
        portrait &&
        typeof portrait !== 'string' &&
        typeof portrait !== 'number'
    ) {
        return (portrait as Media).alt || `Portrait of ${pastorName}`
    }

    return `Portrait of ${pastorName}`
}

export function PastorWelcome({ data }: PastorWelcomeProps) {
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

    const signature = data?.signature ?? 'In Christ,'
    const actionLabel = data?.action?.label ?? 'Meet Our Pastor'
    const actionURL = data?.action?.url ?? '/about/pastor'

    const portraitURL = getPortraitURL(data?.portrait)
    const portraitAlt = getPortraitAlt(data?.portrait, pastorName)

    return (
        <section
            aria-labelledby="pastor-welcome-heading"
            className="bg-background py-16 sm:py-20 lg:py-28"
        >
            <SiteContainer>
                <div className="grid items-center gap-10 lg:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
                    <div className="relative mx-auto w-full max-w-md">
                        <div
                            aria-hidden="true"
                            className="absolute -left-4 -top-4 h-24 w-24 rounded-full bg-accent/35 blur-2xl"
                        />

                        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-muted shadow-xl">
                            {portraitURL ? (
                                <Image
                                    src={portraitURL}
                                    alt={portraitAlt}
                                    fill
                                    sizes="(max-width: 1024px) 90vw, 38vw"
                                    className="object-cover"
                                />
                            ) : (
                                <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/15 via-secondary to-accent/25 p-8 text-center">
                                    <p className="max-w-xs font-serif text-2xl font-semibold text-primary">
                                        Pastor portrait
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="absolute -bottom-5 left-5 right-5 rounded-xl border border-border/70 bg-background/95 px-5 py-4 shadow-lg backdrop-blur-sm">
                            <p className="font-serif text-lg font-semibold text-primary">
                                {pastorName}
                            </p>

                            <p className="mt-1 text-sm uppercase tracking-[0.16em] text-muted-foreground">
                                {pastorTitle}
                            </p>
                        </div>
                    </div>

                    <div className="pt-8 lg:pt-0">
                        {eyebrow ? (
                            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
                                {eyebrow}
                            </p>
                        ) : null}

                        <h2
                            id="pastor-welcome-heading"
                            className="mt-4 max-w-2xl text-balance font-serif text-3xl font-semibold leading-tight text-foreground sm:text-4xl lg:text-5xl"
                        >
                            {heading}
                        </h2>

                        <div
                            aria-hidden="true"
                            className="mt-6 h-1 w-20 rounded-full bg-accent"
                        />

                        <blockquote className="mt-7 max-w-3xl">
                            <p className="text-pretty text-lg leading-8 text-muted-foreground sm:text-xl sm:leading-9">
                                “{message}”
                            </p>
                        </blockquote>

                        <div className="mt-7">
                            {signature ? (
                                <p className="font-serif text-lg italic text-muted-foreground">
                                    {signature}
                                </p>
                            ) : null}

                            <p className="mt-1 font-serif text-xl font-semibold text-primary">
                                {pastorName}
                            </p>
                        </div>

                        {actionLabel && actionURL ? (
                            <div className="mt-8">
                                <Link
                                    href={actionURL}
                                    className="inline-flex min-h-12 items-center justify-center rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                >
                                    {actionLabel}
                                </Link>
                            </div>
                        ) : null}
                    </div>
                </div>
            </SiteContainer>
        </section>
    )
}