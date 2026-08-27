import { APIError, type CollectionConfig } from 'payload'

import { canManageSchool, hideUnless } from '@/access/roles'
import {
  getActiveVSLFamilyKey,
  shouldRevokeVSLFamilyAccess,
  shouldStampVSLProfileVerification,
} from '@/features/school-registration/familyReview'
import { createVSLSchoolFamilyID } from '@/features/school-registration/familyIdentity'
import { getVSLPublicURL } from '@/features/school-registration/publicURL'
import { vslEncryptedFieldHooks } from '@/features/school-registration/encryption'
import { validateVSLEncryptedEmail } from '@/features/school-registration/validation'

export const SchoolFamilies: CollectionConfig = {
  slug: 'school-families',
  labels: {
    singular: 'School Family',
    plural: 'School Families',
  },
  admin: {
    hidden: ({ user }) => hideUnless(user, ['administrator', 'school-manager']),
    group: 'School Ministry',
    useAsTitle: 'schoolFamilyID',
    defaultColumns: [
      'schoolFamilyID',
      'familyRegistrationType',
      'parishFamilyID',
      'fatherName',
      'motherName',
      'status',
    ],
    description:
      'One long-lived household record shared by every VSL student and yearly enrollment.',
  },
  access: {
    create: canManageSchool,
    delete: () => false,
    read: canManageSchool,
    update: canManageSchool,
  },
  fields: [
    {
      name: 'schoolFamilyID',
      type: 'text',
      label: 'Mã Gia Đình Trường · School Family ID',
      required: true,
      unique: true,
      index: true,
      admin: {
        description:
          'Permanent VSL household identifier, generated automatically and retained across school years.',
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'familyRegistrationType',
      type: 'select',
      label: 'Parish Registration',
      required: true,
      defaultValue: 'parish',
      index: true,
      options: [
        { label: 'Registered Parish Family', value: 'parish' },
        { label: 'Not Registered with the Parish', value: 'non-parish' },
      ],
      admin: {
        description:
          'Non-parish families use their generated School Family ID for future secure registration.',
        position: 'sidebar',
      },
    },
    {
      name: 'parishFamilyID',
      type: 'text',
      label: 'Số Danh Bộ · Parish Family ID',
      index: true,
      validate: (
        value: unknown,
        { siblingData }: { siblingData: { familyRegistrationType?: string } },
      ) =>
        siblingData.familyRegistrationType !== 'parish' ||
        (typeof value === 'string' && Boolean(value.trim())) ||
        'Parish Family ID is required for a registered parish family.',
      admin: {
        condition: (_, siblingData) => siblingData.familyRegistrationType !== 'non-parish',
        description: 'Required only when the household is registered with the parish.',
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'active',
      admin: { position: 'sidebar' },
      options: [
        { label: 'Pending School Review', value: 'pending-review' },
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
      ],
    },
    {
      name: 'registrationSource',
      type: 'select',
      label: 'Registration Source',
      required: true,
      defaultValue: 'parent',
      index: true,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description:
          'Shows whether this household registered directly or was entered with school staff assistance.',
      },
      options: [
        { label: 'Parent Registration', value: 'parent' },
        { label: 'Staff-Assisted Registration', value: 'staff-assisted' },
      ],
    },
    {
      name: 'assistedBy',
      type: 'relationship',
      relationTo: 'users',
      label: 'Assisted By',
      admin: {
        position: 'sidebar',
        readOnly: true,
        condition: (_, siblingData) => siblingData.registrationSource === 'staff-assisted',
        description: 'School account that entered or completed this registration for the family.',
      },
    },
    {
      name: 'assistedAt',
      type: 'date',
      label: 'Assisted At',
      admin: {
        position: 'sidebar',
        readOnly: true,
        condition: (_, siblingData) => siblingData.registrationSource === 'staff-assisted',
      },
    },
    {
      name: 'assistanceNote',
      type: 'textarea',
      label: 'Assistance Note',
      hooks: vslEncryptedFieldHooks,
      admin: {
        rows: 3,
        condition: (_, siblingData) => siblingData.registrationSource === 'staff-assisted',
        description:
          'Internal note describing the staff assistance provided. This is not shown to the parent.',
      },
    },
    {
      name: 'activeParishFamilyKey',
      type: 'text',
      unique: true,
      index: true,
      admin: { hidden: true },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Household',
          fields: [
            {
              name: 'address',
              type: 'textarea',
              label: 'Địa Chỉ · Address',
              required: true,
              admin: { rows: 2 },
              hooks: vslEncryptedFieldHooks,
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'emergencyContactName',
                  type: 'text',
                  label: 'Tên Liên Lạc Khẩn Cấp · Emergency Contact',
                  required: true,
                  hooks: vslEncryptedFieldHooks,
                },
                {
                  name: 'emergencyContactPhone',
                  type: 'text',
                  label: 'Điện Thoại Khẩn Cấp · Emergency Phone',
                  required: true,
                  hooks: vslEncryptedFieldHooks,
                },
              ],
            },
          ],
        },
        {
          label: 'Parents / Guardians',
          fields: [
            {
              name: 'fatherName',
              type: 'text',
              label: "Tên Cha · Father's Name",
              hooks: vslEncryptedFieldHooks,
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'fatherPhone',
                  type: 'text',
                  label: "Điện Thoại Cha · Father's Phone",
                  hooks: vslEncryptedFieldHooks,
                },
                {
                  name: 'fatherEmail',
                  type: 'email',
                  label: "Điện Thư Cha · Father's Email",
                  hooks: vslEncryptedFieldHooks,
                  validate: validateVSLEncryptedEmail,
                },
              ],
            },
            {
              name: 'motherName',
              type: 'text',
              label: "Tên Mẹ · Mother's Name",
              hooks: vslEncryptedFieldHooks,
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'motherPhone',
                  type: 'text',
                  label: "Điện Thoại Mẹ · Mother's Phone",
                  hooks: vslEncryptedFieldHooks,
                },
                {
                  name: 'motherEmail',
                  type: 'email',
                  label: "Điện Thư Mẹ · Mother's Email",
                  hooks: vslEncryptedFieldHooks,
                  validate: validateVSLEncryptedEmail,
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'verifiedParentEmail',
      type: 'email',
      label: 'Verified Parent Email',
      admin: {
        description:
          'The only email allowed to request Returning Family access. Change it only after verifying the parent in person; existing access will be revoked.',
        position: 'sidebar',
      },
    },
    {
      name: 'emailVerifiedAt',
      type: 'date',
      label: 'Parent Email Verified At',
      admin: {
        description: 'Recorded when the parent used the single-use email confirmation link.',
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'portalAccessRequestedAt',
      type: 'date',
      admin: { hidden: true },
    },
    {
      name: 'profileVerifiedAt',
      type: 'date',
      label: 'School Approval Recorded At',
      admin: {
        description: 'Stamped automatically when school staff activates this family.',
        position: 'sidebar',
        readOnly: true,
      },
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (!data) return data
        if (!data.schoolFamilyID) data.schoolFamilyID = createVSLSchoolFamilyID()
        if (typeof data.schoolFamilyID === 'string') {
          data.schoolFamilyID = data.schoolFamilyID.trim().toUpperCase()
        }
        if (typeof data.parishFamilyID === 'string') {
          data.parishFamilyID = data.parishFamilyID.trim().toUpperCase()
        }
        if (typeof data.fatherEmail === 'string') {
          data.fatherEmail = data.fatherEmail.trim().toLowerCase()
        }
        if (typeof data.motherEmail === 'string') {
          data.motherEmail = data.motherEmail.trim().toLowerCase()
        }
        if (typeof data.verifiedParentEmail === 'string') {
          data.verifiedParentEmail = data.verifiedParentEmail.trim().toLowerCase()
        }
        return data
      },
    ],
    beforeChange: [
      async ({ data, operation, originalDoc, req }) => {
        if (!data) return data

        const previousStatus = operation === 'create' ? null : originalDoc?.status
        const nextStatus = data.status ?? originalDoc?.status
        const parishFamilyID = data.parishFamilyID ?? originalDoc?.parishFamilyID
        const activeParishFamilyKey = getActiveVSLFamilyKey(nextStatus, parishFamilyID)
        data.activeParishFamilyKey = activeParishFamilyKey

        if (activeParishFamilyKey) {
          const activeMatch = await req.payload.find({
            collection: 'school-families',
            depth: 0,
            limit: 1,
            overrideAccess: true,
            req,
            where: {
              and: [
                { activeParishFamilyKey: { equals: activeParishFamilyKey } },
                ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : []),
              ],
            },
          })
          if (activeMatch.totalDocs > 0) {
            throw new APIError(
              'Another active family already uses this Parish Family ID. Reconcile the pending claims before activation.',
              409,
            )
          }
        }

        if (shouldStampVSLProfileVerification(previousStatus, nextStatus)) {
          data.profileVerifiedAt = new Date().toISOString()
        }

        return data
      },
    ],
    afterChange: [
      async ({ doc, operation, previousDoc, req }) => {
        if (
          operation === 'update' &&
          shouldRevokeVSLFamilyAccess(previousDoc, {
            familyRegistrationType: doc.familyRegistrationType,
            parishFamilyID: doc.parishFamilyID,
            schoolFamilyID: doc.schoolFamilyID,
            status: doc.status,
            verifiedParentEmail: doc.verifiedParentEmail,
          })
        ) {
          await req.payload.delete({
            collection: 'school-family-access-tokens',
            overrideAccess: true,
            req,
            where: { family: { equals: doc.id } },
          })
          await req.payload.delete({
            collection: 'school-family-sessions',
            overrideAccess: true,
            req,
            where: { family: { equals: doc.id } },
          })
        }

        if (
          operation !== 'update' ||
          previousDoc?.status !== 'pending-review' ||
          doc.status !== 'active' ||
          !doc.emailVerifiedAt ||
          !doc.verifiedParentEmail
        ) {
          return doc
        }

        try {
          const pageURL = getVSLPublicURL().toString()

          await req.payload.sendEmail({
            to: doc.verifiedParentEmail,
            subject: 'VSL family profile approved',
            text: `Your VSL family profile has been approved. You may now use Returning Family to request secure access and continue registration.\n\n${pageURL}`,
            html: `<div style="font-family:Arial,sans-serif;color:#222;line-height:1.6"><h1 style="font-size:22px">VSL family profile approved</h1><p>Your family profile has been approved.</p><p>You may now use <strong>Returning Family</strong> to request secure access and continue registration.</p><p><a href="${pageURL}">Open the VSL school page</a></p></div>`,
          })
        } catch (error) {
          req.payload.logger.error({
            err: error,
            msg: 'VSL family approval email could not be sent.',
          })
        }

        return doc
      },
    ],
  },
  timestamps: true,
}
