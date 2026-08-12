import escapeHTML from 'escape-html'
import type { Endpoint } from 'payload'

type ContactRequestBody = {
  recipient?: unknown
  name?: unknown
  email?: unknown
  phone?: unknown
  subject?: unknown
  message?: unknown
  website?: unknown
}

function getString(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export const contactEndpoint: Endpoint = {
  path: '/contact',
  method: 'post',
  handler: async (req) => {
    if (!req.json) {
      return Response.json({ message: 'Invalid request.' }, { status: 400 })
    }

    let body: ContactRequestBody

    try {
      body = (await req.json()) as ContactRequestBody
    } catch {
      return Response.json({ message: 'Invalid request.' }, { status: 400 })
    }

    // Quietly accept honeypot submissions so bots receive no useful feedback.
    if (getString(body.website, 200)) {
      return Response.json({ message: 'Message received.' })
    }

    const recipientID = getString(body.recipient, 100)
    const name = getString(body.name, 120)
    const email = getString(body.email, 254)
    const phone = getString(body.phone, 40)
    const subject = getString(body.subject, 160).replace(/[\r\n]+/g, ' ')
    const message = getString(body.message, 5000)

    if (!recipientID || !name || !isEmail(email) || !message) {
      return Response.json(
        { message: 'Please complete the required fields and provide a valid email address.' },
        { status: 400 },
      )
    }

    const contactPage = await req.payload.findGlobal({
      slug: 'contact-page',
      overrideAccess: true,
    })

    const recipient = contactPage.recipients?.find(
      (option) => option.id === recipientID && option.enabled !== false,
    )

    if (!recipient?.email) {
      return Response.json(
        { message: 'That parish recipient is not currently available. Please choose another.' },
        { status: 400 },
      )
    }

    if (req.payload.email.name === 'console') {
      req.payload.logger.error(
        'Contact form delivery attempted before an email adapter was configured.',
      )

      return Response.json(
        { message: 'Email delivery is not configured yet. Please contact the parish directly.' },
        { status: 503 },
      )
    }

    const safeName = escapeHTML(name)
    const safeEmail = escapeHTML(email)
    const safePhone = escapeHTML(phone)
    const safeSubject = escapeHTML(subject)
    const safeMessage = escapeHTML(message).replace(/\n/g, '<br />')
    const safeRecipient = escapeHTML(recipient.label)

    try {
      await req.payload.sendEmail({
        to: recipient.email,
        replyTo: email,
        subject: `[CHỨNG NHÂN Website] ${subject || `Message for ${recipient.label}`}`,
        text: [
          `Recipient: ${recipient.label}`,
          `From: ${name}`,
          `Email: ${email}`,
          phone ? `Phone: ${phone}` : '',
          subject ? `Subject: ${subject}` : '',
          '',
          message,
        ]
          .filter(Boolean)
          .join('\n'),
        html: `
          <div style="font-family: Arial, sans-serif; color: #222; line-height: 1.6;">
            <h1 style="font-size: 22px;">New parish website message</h1>
            <p><strong>Recipient:</strong> ${safeRecipient}</p>
            <p><strong>From:</strong> ${safeName}</p>
            <p><strong>Email:</strong> ${safeEmail}</p>
            ${phone ? `<p><strong>Phone:</strong> ${safePhone}</p>` : ''}
            ${subject ? `<p><strong>Subject:</strong> ${safeSubject}</p>` : ''}
            <hr style="border: 0; border-top: 1px solid #ddd; margin: 24px 0;" />
            <p>${safeMessage}</p>
          </div>
        `,
      })
    } catch (error) {
      req.payload.logger.error({ err: error, msg: 'Contact form email could not be sent.' })

      return Response.json(
        { message: 'Your message could not be sent right now. Please try again shortly.' },
        { status: 500 },
      )
    }

    return Response.json({ message: 'Message sent.' })
  },
}
