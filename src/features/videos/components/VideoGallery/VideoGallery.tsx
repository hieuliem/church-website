'use client'

import { useRef, useState } from 'react'

import type { LatestVideo } from '../../types'
import { FeaturedVideo } from '../FeaturedVideo'
import { VideoStory } from '../VideoStory'

export type VideoGalleryProps = {
  featured: LatestVideo
  secondary: LatestVideo[]
}

export function VideoGallery({ featured, secondary }: VideoGalleryProps) {
  const [activeVideo, setActiveVideo] = useState(featured)
  const [isPlaying, setIsPlaying] = useState(false)
  const playerRef = useRef<HTMLDivElement>(null)

  function playVideo(video: LatestVideo) {
    setActiveVideo(video)
    setIsPlaying(true)

    requestAnimationFrame(() => {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      playerRef.current?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'center',
      })
    })
  }

  return (
    <div>
      <div className="relative mt-10 sm:mt-12" ref={playerRef}>
        <div
          aria-hidden="true"
          className="absolute -inset-6 rounded-[2.5rem] bg-accent/10 blur-3xl"
        />

        <FeaturedVideo
          className="relative border-white/10 bg-neutral-900/80 shadow-[0_40px_100px_-35px_rgba(0,0,0,0.95)] backdrop-blur-sm"
          eyebrow={activeVideo.state === 'replay' ? 'Latest Homily' : 'Featured Video'}
          isPlaying={isPlaying}
          onPlay={() => playVideo(activeVideo)}
          tone="cinematic"
          video={activeVideo}
        />

        <p className="sr-only" aria-live="polite">
          {isPlaying ? `Now playing ${activeVideo.title}` : ''}
        </p>
      </div>

      {secondary.length > 0 ? (
        <div className="mt-14 border-t border-white/10 pt-10 sm:mt-16 sm:pt-12">
          <div className="grid gap-6 md:grid-cols-3">
            {secondary.map((video) => (
              <VideoStory
                isActive={activeVideo.id === video.id}
                key={video.id}
                onSelect={playVideo}
                video={video}
              />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}
