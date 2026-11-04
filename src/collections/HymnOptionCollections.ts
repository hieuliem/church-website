import type { CollectionConfig } from 'payload'

import { anyone } from '@/access/anyone'
import { canEditCalendar, canManageCalendar } from '@/access/roles'
import { slugifyOptionValue } from '@/utilities/slugifyOptionValue'

type HymnOptionCollectionOptions = {
  description: string
  labelPlaceholder?: string
  plural: string
  singular: string
  slug: string
}

/**
 * Small, editable vocabularies used by the Hymn catalog. Keeping them as
 * collections lets editors add or rename choices from the Hymn form itself.
 */
export function createHymnOptionCollection({
  description,
  labelPlaceholder = 'Nhập lễ · Entrance',
  plural,
  singular,
  slug,
}: HymnOptionCollectionOptions): CollectionConfig {
  return {
    slug,
    labels: {
      singular,
      plural,
    },
    admin: {
      group: 'Liturgy & Calendar',
      useAsTitle: 'label',
      defaultColumns: ['label', 'value', 'sortOrder'],
      description,
    },
    access: {
      create: canEditCalendar,
      delete: canManageCalendar,
      read: anyone,
      update: canEditCalendar,
    },
    defaultSort: 'sortOrder',
    fields: [
      {
        name: 'label',
        type: 'text',
        label: 'Display Label',
        required: true,
        admin: {
          placeholder: labelPlaceholder,
          description: 'The wording shown in the Hymn form and public listings.',
        },
      },
      {
        name: 'value',
        type: 'text',
        label: 'Stable Key',
        unique: true,
        index: true,
        admin: {
          position: 'sidebar',
          description:
            'Optional machine-readable key used by imports and reports. Leave blank to generate it from the label.',
        },
      },
      {
        name: 'sortOrder',
        type: 'number',
        label: 'Sort Order',
        required: true,
        defaultValue: 100,
        admin: {
          position: 'sidebar',
          description: 'Lower numbers appear first in the Hymn form.',
        },
      },
    ],
    hooks: {
      beforeValidate: [
        ({ data }) => {
          if (data && !data.value && typeof data.label === 'string') {
            data.value = slugifyOptionValue(data.label)
          }

          return data
        },
      ],
    },
  }
}
