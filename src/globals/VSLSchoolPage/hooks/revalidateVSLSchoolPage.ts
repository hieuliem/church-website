import type { GlobalAfterChangeHook } from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

export const revalidateVSLSchoolPage: GlobalAfterChangeHook = ({
  doc,
  req: { context, payload },
}) => {
  if (!context.disableRevalidate) {
    payload.logger.info('Revalidating VSL school page')
    revalidateTag('global_vsl-school-page', 'max')
    revalidatePath('/ministries/truong-thanh-vinh-son-liem')
  }

  return doc
}
