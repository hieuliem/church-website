import PageTemplate, { generateMetadata } from './[slug]/page'
import { HomepageHeroSection } from '@/features/hero'

export default function HomePage() {
    return (
        <main>
            <HomepageHeroSection />

            {/* Existing homepage content can remain below temporarily. */}
        </main>
    )
}

export { generateMetadata }
