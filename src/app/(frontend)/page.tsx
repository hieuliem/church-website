import { FeaturedArticleSection } from '@/features/articles'
import { HomepageHeroSection } from '@/features/hero'
import { HomepageContent } from '@/features/homepage'
import { LivestreamHeroGate } from '@/features/livestream/components/LivestreamHeroGate'
import { VideoSection } from '@/features/videos'

export default function HomePage() {
  return (
    <main>
      <LivestreamHeroGate />
      {/* This component will be the default fallback if no Livestream set */}
      <HomepageHeroSection />
      {/* ========================= */}
      <FeaturedArticleSection />
      <HomepageContent />
      <VideoSection />
    </main>
  )
}

export { generateMetadata } from './[slug]/page'
