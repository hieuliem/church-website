import type { CollectionBeforeChangeHook } from 'payload'

import { getUserRole } from '@/access/roles'

export const forceContributorDraft: CollectionBeforeChangeHook = ({ data, req }) => {
  if (getUserRole(req.user) === 'contributor') {
    return { ...data, _status: 'draft' }
  }

  return data
}
