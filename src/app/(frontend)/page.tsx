import { FeaturedArticle } from '@/features/articles'
import { HomepageHeroSection } from '@/features/hero'
import { HomepageContent } from '@/features/homepage'

export default function HomePage() {
  return (
    <main>
      <HomepageHeroSection />
      <HomepageContent />
    </main>
  )
}

export { generateMetadata } from './[slug]/page'
