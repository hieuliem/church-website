import { PastorWelcomeSection } from '@/features/pastor'
import { HomepageHeroSection } from '@/features/hero'
import { ParishInformationLoader } from '@/features/parish-information'
import { HomepageContent } from '@/features/homepage'

export default function HomePage() {
  return (
    <main>
      <HomepageHeroSection />
      <PastorWelcomeSection />
      <ParishInformationLoader />
      {/* Existing homepage content can remain below temporarily. */}
      <HomepageContent />
    </main>
  )
}

export { generateMetadata } from './[slug]/page'
