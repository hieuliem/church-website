import type { GlobalConfig } from 'payload'

import { revalidateContactPage } from './ContactPage/hooks/revalidateContactPage'
import { canManageSiteContent, canManageSiteContentField, hideUnless } from '@/access/roles'

export const ContactPage: GlobalConfig = {
  slug: 'contact-page',
  label: 'Contact Page',

  admin: {
    hidden: ({ user }) => hideUnless(user, ['administrator', 'editor']),
    group: 'Church Website',
    description:
      'Manage the public contact page and the parish recipients visitors may choose from.',
  },

  access: {
    read: () => true,
    update: canManageSiteContent,
  },

  fields: [
    {
      type: 'collapsible',
      label: 'Page Introduction',
      admin: {
        initCollapsed: false,
      },
      fields: [
        {
          name: 'eyebrow',
          type: 'text',
          defaultValue: 'Contact Our Parish',
        },
        {
          name: 'heading',
          type: 'text',
          defaultValue: 'Begin a Conversation',
        },
        {
          name: 'description',
          type: 'textarea',
          defaultValue:
            'Whether you have a question, a prayer need, or a desire to become more involved, we are ready to listen.',
          admin: {
            rows: 4,
          },
        },
        {
          name: 'formHeading',
          type: 'text',
          defaultValue: 'How may we help?',
        },
        {
          name: 'formDescription',
          type: 'textarea',
          defaultValue:
            'Choose the parish ministry best suited to your message. Your note will be delivered directly to that team.',
          admin: {
            rows: 3,
          },
        },
      ],
    },

    {
      name: 'recipients',
      type: 'array',
      label: 'Message Recipients',
      required: true,
      minRows: 1,
      admin: {
        description:
          'Visitors see the recipient name and description. Email addresses remain private and are validated on the server.',
        initCollapsed: false,
      },
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          label: 'Available on Contact Form',
          defaultValue: true,
        },
        {
          name: 'label',
          type: 'text',
          label: 'Recipient Name',
          required: true,
          admin: {
            placeholder: 'Parish Office',
          },
        },
        {
          name: 'description',
          type: 'text',
          label: 'Short Description',
          admin: {
            placeholder: 'General questions, records, and parish information',
          },
        },
        {
          name: 'email',
          type: 'email',
          label: 'Delivery Email Address',
          required: true,
          access: {
            read: canManageSiteContentField,
          },
          admin: {
            description: 'Private. This address is never sent to the visitor’s browser.',
          },
        },
      ],
    },

    {
      type: 'collapsible',
      label: 'Confirmation',
      admin: {
        initCollapsed: false,
      },
      fields: [
        {
          name: 'confirmationHeading',
          type: 'text',
          defaultValue: 'Your message is on its way.',
        },
        {
          name: 'confirmationMessage',
          type: 'textarea',
          defaultValue:
            'Thank you for reaching out. A member of our parish community will respond as soon as possible.',
          admin: {
            rows: 3,
          },
        },
      ],
    },
  ],

  hooks: {
    afterChange: [revalidateContactPage],
  },
}
