import { PastorWelcomeSection } from '@/features/pastor'
import PageTemplate, { generateMetadata } from './[slug]/page'
import { HomepageHeroSection } from '@/features/hero'
import { ParishInformationLoader } from '@/features/parish-information'

export default function HomePage() {
    return (
        <main>
            <HomepageHeroSection />
            <PastorWelcomeSection />
            <ParishInformationLoader />
            {/* Existing homepage content can remain below temporarily. */}
        </main>
    )
}

export { generateMetadata }
