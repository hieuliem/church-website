import { createHymnOptionCollection } from '../HymnOptionCollections'

export const LiturgicalSeasons = createHymnOptionCollection({
  slug: 'liturgical-seasons',
  singular: 'Liturgical Season',
  plural: 'Liturgical Seasons',
  description:
    'Editable choices for the Suggested Liturgical Season field on Hymns. Add or rename a season here, or create one directly from a Hymn.',
})
