import type { CollectionConfig } from 'payload'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'

import { anyone } from '../access/anyone'
import { canCreateMedia, canDeleteMedia, canUpdateMedia } from '../access/roles'
import {
  revalidateMediaBulletin,
  revalidateMediaBulletinDelete,
} from './Media/hooks/revalidateMediaBulletin'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const webpFormatOptions = {
  format: 'webp' as const,
  options: {
    quality: 82,
  },
}

export const Media: CollectionConfig = {
  slug: 'media',
  folders: true,
  access: {
    create: canCreateMedia,
    delete: canDeleteMedia,
    read: anyone,
    update: canUpdateMedia,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      //required: true,
    },
    {
      name: 'caption',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
    },
    {
      name: 'editorialCaption',
      type: 'textarea',
      label: 'Editorial Caption',
      admin: {
        description: 'Describe the moment, people, or story shown in the photograph.',
        rows: 3,
      },
    },
    {
      name: 'credit',
      type: 'text',
      label: 'Photo Credit',
      admin: {
        description:
          'For photographs: photographer, ministry, archive, or source. For bulletin PDFs: liturgical color (green, red, violet, rose, white, or gold).',
      },
    },
    {
      name: 'location',
      type: 'text',
      label: 'Location',
      admin: {
        description: 'Where the photograph was taken, such as Richmond, Virginia.',
      },
    },
    {
      name: 'takenAt',
      type: 'date',
      label: 'Date Taken',
      admin: {
        description: 'The date the photograph was taken, when known.',
        date: {
          pickerAppearance: 'dayOnly',
          displayFormat: 'MMMM d, yyyy',
        },
      },
    },
  ],
  hooks: {
    afterChange: [revalidateMediaBulletin],
    afterDelete: [revalidateMediaBulletinDelete],
  },
  upload: {
    // Upload to the public/media directory in Next.js making them publicly accessible even outside of Payload
    staticDir: path.resolve(dirname, '../../public/media'),
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    // Client uploads write the source directly to Vercel Blob before Payload
    // processes it. Keep that source filename and format in sync with Blob;
    // the responsive sizes below are still generated as optimized WebP files.
    resizeOptions: {
      width: 1920,
      withoutEnlargement: true,
    },
    imageSizes: [
      {
        name: 'thumbnail',
        width: 300,
        formatOptions: webpFormatOptions,
      },
      {
        name: 'square',
        width: 500,
        height: 500,
        formatOptions: webpFormatOptions,
      },
      {
        name: 'small',
        width: 600,
        formatOptions: webpFormatOptions,
      },
      {
        name: 'medium',
        width: 900,
        formatOptions: webpFormatOptions,
      },
      {
        name: 'large',
        width: 1400,
        formatOptions: webpFormatOptions,
      },
      {
        name: 'xlarge',
        width: 1920,
        formatOptions: webpFormatOptions,
      },
      {
        name: 'og',
        width: 1200,
        height: 630,
        crop: 'center',
        formatOptions: webpFormatOptions,
      },
    ],
  },
}
