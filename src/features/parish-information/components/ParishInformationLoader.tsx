import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { ParishInformationSection } from './ParishInformationSection'
import { safeLoad } from '@/lib/safe-loader'

export async function ParishInformationLoader() {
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
        'ParishInformationSection',
    )

    return <ParishInformationSection data={homepage?.parishInformation} />
}