import { createHymnOptionCollection } from '../HymnOptionCollections'

export const HymnAuthors = createHymnOptionCollection({
  slug: 'hymn-authors',
  singular: 'Hymn Author',
  plural: 'Hymn Authors',
  labelPlaceholder: 'Tác giả',
  description:
    'Editable choices for the Author field on Hymns. Add or rename an author here, or create one directly from a Hymn.',
})
