import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { PastorWelcome } from './PastorWelcome'

export async function PastorWelcomeSection() {
    try {
        const payload = await getPayload({
            config: configPromise,
        })

        const homepage = await payload.findGlobal({
            slug: 'homepage',
            depth: 1,
        })

        return <PastorWelcome data={homepage.pastorWelcome} />
    } catch (error) {
        console.error('Unable to load Pastor Welcome:', error)

        return <PastorWelcome />
    }
}
