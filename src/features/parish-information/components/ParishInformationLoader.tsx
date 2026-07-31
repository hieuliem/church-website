import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { ParishInformationSection } from './ParishInformationSection'

export async function ParishInformationLoader() {
    try {
        const payload = await getPayload({
            config: configPromise,
        })

        const homepage = await payload.findGlobal({
            slug: 'homepage',
            depth: 1,
        })

        return (
            <ParishInformationSection
                data={homepage.parishInformation}
            />
        )
    } catch (error) {
        console.error('Unable to load parish information:', error)

        return null
    }
}