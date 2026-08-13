import { LivestreamHeroGate } from '@/features/livestream/components/LivestreamHeroGate'
import { CommunitySectionLoader } from '@/features/community'
import { HomepageContent } from '@/features/homepage'
import { VideoSection } from '@/features/videos'
import { VisitSectionLoader } from '@/features/visit'

export default function HomePage() {
  return (
    <main>
      <LivestreamHeroGate />

      <HomepageContent />

      <VideoSection />

      <CommunitySectionLoader />

      <VisitSectionLoader />
    </main>
  )
}

export { generateMetadata } from './[slug]/page'
