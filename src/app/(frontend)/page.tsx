import { FeaturedArticleSection } from '@/features/articles'
import { CommunitySection } from '@/features/community'
import { HomepageContent } from '@/features/homepage'
import { LivestreamHeroGate } from '@/features/livestream/components/LivestreamHeroGate'
import { VideoSection } from '@/features/videos'
import { VisitSection } from '@/features/visit'

export default function HomePage() {
  return (
    <main>
      <LivestreamHeroGate />
      {/* This component will be the default fallback if no Livestream set */}
      {/* <HomepageHeroSection /> */}
      {/* ======================= */}

      <FeaturedArticleSection />

      <HomepageContent />

      <VideoSection />

      <CommunitySection />

      <VisitSection />
    </main>
  )
}

export { generateMetadata } from './[slug]/page'
