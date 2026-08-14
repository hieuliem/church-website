import { getYouTubeVideoID } from '@/features/livestream/lib/youtube'
import type { YouTubeVideoBlock as YouTubeVideoBlockProps } from '@/payload-types'
import React from 'react'

export const YouTubeVideoBlock: React.FC<YouTubeVideoBlockProps> = ({ caption, youtubeURL }) => {
  const videoID = getYouTubeVideoID(youtubeURL)

  if (!videoID) return null

  const embedURL = `https://www.youtube-nocookie.com/embed/${videoID}?rel=0&modestbranding=1`

  return (
    <figure className="not-prose mx-auto my-10 w-full max-w-[48rem]">
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-border bg-black shadow-sm">
        <iframe
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          src={embedURL}
          title={caption || 'YouTube video'}
        />
      </div>
      {caption ? (
        <figcaption className="mt-3 text-center text-sm leading-6 text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}
