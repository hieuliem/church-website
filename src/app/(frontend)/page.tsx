import { PastorWelcomeSection } from '@/features/pastor'
import PageTemplate, { generateMetadata } from './[slug]/page'
import { HomepageHeroSection } from '@/features/hero'

export default function HomePage() {
    return (
        <main>
            <HomepageHeroSection />
            <PastorWelcomeSection />
            {/* Existing homepage content can remain below temporarily. */}
        </main>
    )
}

export { generateMetadata }
