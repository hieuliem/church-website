import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { PastorWelcome } from './PastorWelcome'
import { safeLoad } from '@/lib/safe-loader'

export async function PastorWelcomeSection() {
    const homepage = await safeLoad(
        async () => {
            const payload = await getPayload({
                config: configPromise,
            })

            return payload.findGlobal({
                slug: 'homepage',
                depth: 1,
            })
        },
        'PastorWelcome',
    )

    return <PastorWelcome data={homepage?.pastorWelcome} />
}

