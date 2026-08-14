import { getYouTubeVideoID } from '@/features/livestream/lib/youtube'
import type { Block, TextFieldSingleValidation } from 'payload'

export const YouTubeVideo: Block = {
  slug: 'youtubeVideo',
  interfaceName: 'YouTubeVideoBlock',
  labels: {
    singular: 'YouTube Video',
    plural: 'YouTube Videos',
  },
  fields: [
    {
      name: 'youtubeURL',
      type: 'text',
      admin: {
        description:
          'Paste a YouTube watch, share, Shorts, live, or embed link. The video will play inside the article.',
        placeholder: 'https://www.youtube.com/watch?v=...',
      },
      label: 'YouTube URL',
      required: true,
      validate: ((value) =>
        getYouTubeVideoID(value)
          ? true
          : 'Please enter a valid YouTube video URL.') as TextFieldSingleValidation,
    },
    {
      name: 'caption',
      type: 'text',
      admin: {
        description: 'Optional context shown beneath the video.',
      },
      label: 'Caption',
    },
  ],
}
