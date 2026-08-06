import { CommunitySectionLoader } from '@/features/community/components'
import { HomepageContent, PastorParishPanel } from '@/features/homepage'
import { LivestreamHeroGate } from '@/features/livestream/components/LivestreamHeroGate'
import { VideoSection } from '@/features/videos'
import { VisitSection } from '@/features/visit'

export default function HomePage() {
  return (
    <main>
      <LivestreamHeroGate />

      <PastorParishPanel />

      <HomepageContent />

      <VideoSection />

      <CommunitySectionLoader />

      <VisitSection />
    </main>
  )
}

export { generateMetadata } from './[slug]/page'
