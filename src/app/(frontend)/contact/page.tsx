import type { Metadata } from 'next'
import Link from 'next/link'
import configPromise from '@payload-config'
import { ArrowUpRight, MapPin } from 'lucide-react'
import { getPayload } from 'payload'

import { EditorialEyebrow, EditorialHeading, SectionDivider } from '@/design-system'
import { siteIdentity } from '@/features/brand'
import { ContactForm, type ContactRecipientOption } from '@/features/contact'
import { safeLoad } from '@/lib/safe-loader'
import { SiteContainer } from '@/shared/components'

export const metadata: Metadata = {
  title: 'Contact | Chứng Nhân',
  description:
    'Contact Vietnamese Martyrs Church in Richmond, Virginia with a question, prayer need, or parish inquiry.',
}

const defaults = {
  eyebrow: 'Contact Our Parish',
  heading: 'Begin a Conversation',
  description:
    'Whether you have a question, a prayer need, or a desire to become more involved, we are ready to listen.',
  formHeading: 'How may we help?',
  formDescription:
    'Choose the parish ministry best suited to your message. Your note will be delivered directly to that team.',
  confirmationHeading: 'Your message is on its way.',
  confirmationMessage:
    'Thank you for reaching out. A member of our parish community will respond as soon as possible.',
}

async function getContactPage() {
  return safeLoad(async () => {
    const payload = await getPayload({ config: configPromise })

    return payload.findGlobal({
      slug: 'contact-page',
      depth: 0,
    })
  }, 'ContactPage')
}

export default async function ContactPageRoute() {
  const data = await getContactPage()

  const recipients: ContactRecipientOption[] = (data?.recipients ?? [])
    .filter((recipient) => recipient.enabled !== false && Boolean(recipient.id && recipient.label))
    .map((recipient) => ({
      id: recipient.id as string,
      label: recipient.label,
      description: recipient.description,
    }))

  return (
    <main>
      <section
        aria-labelledby="contact-page-heading"
        className="relative isolate overflow-hidden bg-primary py-20 text-primary-foreground sm:py-24 lg:py-32"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(255,255,255,0.12),transparent_34%),linear-gradient(130deg,transparent_42%,rgba(0,0,0,0.2))]"
        />
        <SiteContainer className="relative">
          <div className="max-w-4xl">
            <EditorialEyebrow tone="inverse">{data?.eyebrow || defaults.eyebrow}</EditorialEyebrow>
            <EditorialHeading
              as="h1"
              id="contact-page-heading"
              className="mt-5 max-w-[12ch]"
              size="display"
              tone="inverse"
            >
              {data?.heading || defaults.heading}
            </EditorialHeading>
            <SectionDivider className="mt-8" ornament variant="celebration" />
            <p className="mt-8 max-w-2xl text-pretty text-lg leading-8 text-white/75 sm:text-xl sm:leading-9">
              {data?.description || defaults.description}
            </p>
          </div>
        </SiteContainer>
      </section>

      <section className="py-20 sm:py-24 lg:py-32">
        <SiteContainer>
          <div className="grid items-start gap-14 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)] lg:gap-20">
            <div>
              <EditorialEyebrow>Send a Message</EditorialEyebrow>
              <EditorialHeading as="h2" className="mt-4" size="xl">
                {data?.formHeading || defaults.formHeading}
              </EditorialHeading>
              <SectionDivider className="mt-7" width="sm" />
              <p className="mt-7 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground">
                {data?.formDescription || defaults.formDescription}
              </p>

              <div className="mt-10 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8 lg:p-10">
                <ContactForm
                  confirmationHeading={data?.confirmationHeading || defaults.confirmationHeading}
                  confirmationMessage={data?.confirmationMessage || defaults.confirmationMessage}
                  recipients={recipients}
                />
              </div>
            </div>

            <aside className="space-y-8 lg:sticky lg:top-28">
              {recipients.length > 0 ? (
                <div className="rounded-2xl bg-muted/45 p-7 sm:p-8">
                  <EditorialEyebrow>Who Can Help</EditorialEyebrow>
                  <ul className="mt-6 divide-y divide-border">
                    {recipients.map((recipient) => (
                      <li className="py-5 first:pt-0 last:pb-0" key={recipient.id}>
                        <p className="font-serif text-xl font-semibold text-foreground">
                          {recipient.label}
                        </p>
                        {recipient.description ? (
                          <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            {recipient.description}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="rounded-2xl border border-border p-7 sm:p-8">
                <MapPin aria-hidden="true" className="h-6 w-6 text-primary" strokeWidth={1.6} />
                <EditorialHeading as="h2" className="mt-5" size="sm">
                  Visit the Parish
                </EditorialHeading>
                <p className="mt-4 leading-7 text-muted-foreground">{siteIdentity.address}</p>
                <Link
                  href="https://www.google.com/maps/search/?api=1&query=12500+Patterson+Avenue+Richmond+VA+23238"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
                >
                  Open in Maps
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                </Link>
              </div>
            </aside>
          </div>
        </SiteContainer>
      </section>
    </main>
  )
}
