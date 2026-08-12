import { ArrowUpRight } from 'lucide-react'

import {
  EditorialEyebrow,
  EditorialHeading,
  SceneTransition,
  SectionDivider,
} from '@/design-system'
import { SiteContainer } from '@/shared/components'

import { getLatestVideos } from '../../server'
import { FeaturedVideo } from '../FeaturedVideo'
import { VideoStory } from '../VideoStory'

export type VideoSectionProps = {
  channelURL?: string
}

export async function VideoSection({
  channelURL = process.env.YOUTUBE_CHANNEL_URL,
}: VideoSectionProps) {
  const selection = await getLatestVideos()

  if (!selection.featured) {
    return null
  }

  return (
    <>
      <SceneTransition glow size="lg" variant="light-to-dark" />

      <section className="relative isolate -mt-px overflow-hidden bg-neutral-950 pb-24 text-white sm:pb-28 lg:pb-36">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(184,145,72,0.17),transparent_31%),radial-gradient(circle_at_84%_72%,rgba(255,255,255,0.055),transparent_32%)]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-neutral-950/40 via-transparent to-neutral-950/70"
        />

        <SiteContainer className="relative z-10">
          <header className="mx-auto -mt-4 max-w-3xl text-center sm:-mt-6">
            <EditorialEyebrow align="center" tone="inverse">
              Watch & Reflect
            </EditorialEyebrow>

            <EditorialHeading
              id="latest-videos-heading"
              align="center"
              className="mt-5"
              size="xl"
              tone="inverse"
            >
              Listen again. Carry it with you.
            </EditorialHeading>

            <SectionDivider align="center" className="mt-8" ornament variant="celebration" />

            <p className="mx-auto mt-8 max-w-2xl text-pretty text-lg leading-8 text-white/65">
              Return to the Word through the latest homily, parish reflection, and stories shared by
              our community.
            </p>
          </header>

          <div className="relative mt-16 sm:mt-20">
            <div
              aria-hidden="true"
              className="absolute -inset-6 rounded-[2.5rem] bg-accent/10 blur-3xl"
            />

            <FeaturedVideo
              className="relative border-white/10 bg-neutral-900/80 shadow-[0_40px_100px_-35px_rgba(0,0,0,0.95)] backdrop-blur-sm"
              eyebrow={selection.featured.state === 'replay' ? 'Latest Homily' : 'Featured Video'}
              tone="cinematic"
              video={selection.featured}
            />
          </div>

          {selection.secondary ? (
            <div className="mt-14 border-t border-white/10 pt-10 sm:mt-16 sm:pt-12 lg:ml-auto lg:max-w-5xl">
              <VideoStory
                className="border-white/10 bg-white/[0.04] text-white shadow-none backdrop-blur-sm"
                tone="cinematic"
                video={selection.secondary}
              />
            </div>
          ) : null}

          {channelURL ? (
            <div className="mt-14 flex justify-center">
              <a
                className="inline-flex items-center gap-2 border-b border-accent/40 pb-1 text-sm font-semibold uppercase tracking-[0.14em] text-accent transition-colors duration-300 hover:border-accent motion-reduce:transition-none"
                href={channelURL}
                rel="noreferrer"
                target="_blank"
              >
                Continue on YouTube
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              </a>
            </div>
          ) : null}
        </SiteContainer>
      </section>
      <SceneTransition className="-mt-px" glow size="lg" variant="dark-to-light" />
    </>
  )
}
