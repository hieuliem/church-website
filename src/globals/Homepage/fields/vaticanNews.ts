import { getYouTubeVideoID } from '@/features/livestream/lib/youtube'
import { parseCollaborationsInput } from '@/features/vatican-news/lib/parseCollaborationsInput'
import type { DateField, Field, TextFieldSingleValidation, TextareaField } from 'payload'

const validateFeaturedEndsAt: NonNullable<DateField['validate']> = (value, { siblingData }) => {
  if (!value) {
    return true
  }

  const startsAtRaw = (siblingData as { featuredStartsAt?: string | Date | null } | undefined)
    ?.featuredStartsAt

  if (!startsAtRaw) {
    return true
  }

  const startsAt = new Date(startsAtRaw).getTime()
  const endsAt = new Date(value).getTime()

  if (!Number.isNaN(startsAt) && !Number.isNaN(endsAt) && endsAt <= startsAt) {
    return 'Stop date & time must be after Start date & time.'
  }

  return true
}

const validateCollaborationsInput: NonNullable<TextareaField['validate']> = (value) => {
  if (!value) {
    return true
  }

  const parsed = parseCollaborationsInput(value)

  return parsed.error ?? true
}

const validateYouTubeVideoInput = ((value) => {
  if (!value) {
    return true
  }

  return getYouTubeVideoID(value)
    ? true
    : 'Please enter a valid YouTube URL (watch, share, Shorts, live, or embed) or 11-character YouTube video ID.'
}) as TextFieldSingleValidation

export const vaticanNewsField: Field = {
  name: 'vaticanNews',
  type: 'group',
  label: 'Vatican News',
  fields: [
    {
      name: 'enabled',
      type: 'checkbox',
      label: 'Show Vatican News Section',
      defaultValue: true,
    },
    {
      name: 'eyebrow',
      type: 'text',
      label: 'Eyebrow',
      defaultValue: 'Vatican News',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
      },
    },
    {
      name: 'heading',
      type: 'text',
      label: 'Section Heading',
      defaultValue: 'From the Heart of the Church.',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
      },
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Section Description',
      defaultValue:
        'Follow live papal liturgies, daily Vatican dispatches, and brief reflections from Vatican News English.',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
        rows: 3,
      },
    },
    {
      name: 'featuredTabLabel',
      type: 'text',
      label: 'Featured Tab Label',
      defaultValue: 'Featured',
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
        description: 'Tab label shown when a Featured YouTube URL or video ID is set below.',
      },
    },
    {
      name: 'featuredYoutubeUrl',
      type: 'text',
      label: 'Featured Video — YouTube URL or Video ID',
      validate: validateYouTubeVideoInput,
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
        description:
          'Optional. Paste a YouTube URL or 11-character video ID to show a Featured tab displayed like Live now. Leave blank to hide the Featured tab.',
        placeholder: 'https://www.youtube.com/watch?v=... or EEM7a3mHMR4',
      },
    },
    {
      type: 'row',
      admin: {
        condition: (_, siblingData) =>
          siblingData?.enabled !== false && Boolean(siblingData?.featuredYoutubeUrl),
      },
      fields: [
        {
          name: 'featuredStartsAt',
          type: 'date',
          label: 'Featured Video — Start Date & Time',
          admin: {
            description: 'Optional. Leave blank to display immediately.',
            date: {
              pickerAppearance: 'dayAndTime',
              displayFormat: 'MMMM d, yyyy h:mm a',
            },
          },
        },
        {
          name: 'featuredEndsAt',
          type: 'date',
          label: 'Featured Video — Stop Date & Time',
          validate: validateFeaturedEndsAt,
          admin: {
            description:
              'Optional. Automatically hides the Featured tab at this date and time while keeping it saved here.',
            date: {
              pickerAppearance: 'dayAndTime',
              displayFormat: 'MMMM d, yyyy h:mm a',
            },
          },
        },
      ],
    },
    {
      name: 'featuredTitle',
      type: 'text',
      label: 'Featured Video — Custom Title (Optional)',
      admin: {
        condition: (_, siblingData) =>
          siblingData?.enabled !== false && Boolean(siblingData?.featuredYoutubeUrl),
        description: 'Optional override. Leave blank to use the title from YouTube.',
      },
    },
    {
      name: 'featuredDescription',
      type: 'textarea',
      label: 'Featured Video — Custom Description (Optional)',
      admin: {
        condition: (_, siblingData) =>
          siblingData?.enabled !== false && Boolean(siblingData?.featuredYoutubeUrl),
        description: 'Optional override. Leave blank to use the description from YouTube.',
        rows: 3,
      },
    },
    {
      name: 'collaborationsYoutubePlaylist',
      type: 'textarea',
      label: 'Collaborations — YouTube Playlist or Video URLs/IDs',
      validate: validateCollaborationsInput,
      admin: {
        condition: (_, siblingData) => siblingData?.enabled !== false,
        description:
          'Optional. Paste a permanent YouTube playlist URL/ID (PL... or UU...) or individual YouTube video URLs/IDs (one per line or comma-separated) to show a Collaborations row below Recent broadcasts. Temporary "Play all" (TLGG...) links are not supported by YouTube API.',
        placeholder:
          'https://www.youtube.com/playlist?list=UUsmv_x_1263xEa2x3tpcBXA\n— or individual video URLs/IDs, one per line —',
        rows: 3,
      },
    },
  ],
}
