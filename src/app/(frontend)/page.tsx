import { HomepageHeroSection } from '@/features/hero'
import { HomepageParishPanel } from '@/features/homepage'

export default function HomePage() {
  return (
    <main>
      <HomepageHeroSection />
      <HomepageParishPanel />
    </main>
  )
}

export { generateMetadata } from './[slug]/page'
