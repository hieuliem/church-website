import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import type { AdminViewServerProps } from 'payload'

import { canUseSchoolDataTools } from '@/access/roles'

import { VSLAssistedRegistrationClient } from './VSLAssistedRegistrationClient'
import './VSLAssistedRegistration.css'

export function VSLAssistedRegistration({
    initPageResult,
    params,
    searchParams,
}: AdminViewServerProps) {
    const user = initPageResult.req.user

    if (!user || !canUseSchoolDataTools(initPageResult.req)) {
        return (
            <Gutter>
                <div className="vsl-assisted__unauthorized">
                    <h1>School Manager access required</h1>
                    <p>Your account cannot create staff-assisted VSL registrations.</p>
                </div>
            </Gutter>
        )
    }

    return (
        <DefaultTemplate
            i18n={initPageResult.req.i18n}
            locale={initPageResult.locale}
            params={params}
            payload={initPageResult.req.payload}
            permissions={initPageResult.permissions}
            searchParams={searchParams}
            user={user}
            visibleEntities={initPageResult.visibleEntities}
        >
            <Gutter className="vsl-assisted">
                <header className="vsl-assisted__header">
                    <p className="vsl-assisted__eyebrow">VSL SCHOOL · FAMILY SUPPORT</p>
                    <h1>Assisted Registration</h1>
                    <p>
                        Enter registration information on behalf of a parent or guardian while preserving the
                        parent’s independent secure portal identity.
                    </p>
                </header>

                <div className="vsl-assisted__security-note">
                    <strong>Staff-Assisted Registration</strong>
                    <span>
                        This process records family and enrollment information, but it does not verify a parent
                        email or enable Family Portal access.
                    </span>
                </div>

                <VSLAssistedRegistrationClient />
            </Gutter>
        </DefaultTemplate>
    )
}