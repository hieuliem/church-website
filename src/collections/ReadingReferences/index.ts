import type { CollectionConfig } from 'payload'

import { canManageCalendar } from '@/access/roles'

const citationField = (name: 'gospel' | 'psalm' | 'reading1' | 'reading2', label: string) => ({
  name,
  type: 'array' as const,
  label,
  fields: [
    {
      name: 'citation',
      type: 'text' as const,
      required: true,
    },
  ],
})

export const ReadingReferences: CollectionConfig<'reading-references'> = {
  slug: 'reading-references',
  labels: {
    singular: 'Reading Reference',
    plural: 'Reading References',
  },
  admin: {
    group: 'Liturgy & Calendar',
    useAsTitle: 'titleVietnamese',
    defaultColumns: ['titleVietnamese', 'cycle', 'sourceName', 'capturedAt'],
    description:
      'Reusable Mass-reading citations captured by liturgical celebration and cycle. Scripture text is not stored.',
  },
  access: {
    create: canManageCalendar,
    delete: canManageCalendar,
    read: () => true,
    update: canManageCalendar,
  },
  fields: [
    {
      name: 'identityKey',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'celebrationKey',
      type: 'text',
      required: true,
      index: true,
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'cycle',
      type: 'select',
      required: true,
      index: true,
      options: [
        { label: 'Year A', value: 'year-a' },
        { label: 'Year B', value: 'year-b' },
        { label: 'Year C', value: 'year-c' },
        { label: 'Year I', value: 'year-I' },
        { label: 'Year II', value: 'year-II' },
        { label: 'Proper', value: 'proper' },
      ],
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'titleVietnamese',
      type: 'text',
      required: true,
    },
    citationField('reading1', 'Bài đọc I'),
    citationField('psalm', 'Đáp ca'),
    citationField('reading2', 'Bài đọc II'),
    citationField('gospel', 'Tin Mừng'),
    {
      name: 'sourceName',
      type: 'select',
      required: true,
      options: [
        { label: 'i-Catholic (TGP Sài Gòn)', value: 'i-catholic' },
        { label: 'KPV', value: 'kpv' },
        { label: 'KTCGKPV', value: 'ktcgkpv' },
        { label: 'Mến Thánh Giá Hà Nội', value: 'mtghn' },
      ],
    },
    {
      name: 'sourceURL',
      type: 'text',
      required: true,
    },
    {
      name: 'alternateSourceURL',
      type: 'text',
    },
    {
      name: 'capturedAt',
      type: 'date',
      required: true,
      admin: {
        date: { pickerAppearance: 'dayAndTime' },
        readOnly: true,
      },
    },
  ],
}
