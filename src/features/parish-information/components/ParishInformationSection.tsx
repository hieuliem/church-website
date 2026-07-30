import type { Homepage } from '@/payload-types'
import { SiteContainer } from '@/shared/components'

import { ParishInformationTabs } from './ParishInformationTabs'

type ParishInformationData = NonNullable<
    Homepage['parishInformation']
>

type ParishInformationSectionProps = {
    data?: ParishInformationData | null
}

export function ParishInformationSection({
    data,
}: ParishInformationSectionProps) {
    if (!data || data.enabled === false) {
        return null
    }

    const eyebrow = data.eyebrow || 'Parish Information'
    const heading =
        data.heading || 'Worship, Bulletin & Parish News'
    const description =
        data.description ||
        'Find our weekly Mass schedule, download the latest bulletin, and stay informed about parish announcements.'

    return (
        <section
            aria-labelledby="parish-information-heading"
            className="bg-muted/30 py-16 sm:py-20 lg:py-28"
        >
            <SiteContainer>
                <div className="mx-auto max-w-3xl text-center">
                    {eyebrow ? (
                        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
                            {eyebrow}
                        </p>
                    ) : null}

                    <h2
                        id="parish-information-heading"
                        className="mt-4 text-balance font-serif text-3xl font-semibold leading-tight text-foreground sm:text-4xl lg:text-5xl"
                    >
                        {heading}
                    </h2>

                    {description ? (
                        <p className="mt-5 text-pretty text-lg leading-8 text-muted-foreground">
                            {description}
                        </p>
                    ) : null}
                </div>

                <div className="mx-auto mt-10 max-w-5xl sm:mt-12">
                    <ParishInformationTabs data={data} />
                </div>
            </SiteContainer>
        </section>
    )
}