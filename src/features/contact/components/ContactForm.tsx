'use client'

import type { FormEvent } from 'react'
import { useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'

import type { ContactRecipientOption } from '../types'

type ContactFormProps = {
  recipients: ContactRecipientOption[]
  confirmationHeading: string
  confirmationMessage: string
}

type SubmissionStatus = 'idle' | 'sending' | 'success' | 'error'

const fieldClassName =
  'mt-2 min-h-12 w-full rounded-md border border-border bg-background px-4 py-3 text-base text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60'

export function ContactForm({
  recipients,
  confirmationHeading,
  confirmationMessage,
}: ContactFormProps) {
  const [recipientID, setRecipientID] = useState(recipients[0]?.id ?? '')
  const [status, setStatus] = useState<SubmissionStatus>('idle')
  const [errorMessage, setErrorMessage] = useState('')

  const selectedRecipient = recipients.find((recipient) => recipient.id === recipientID)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const form = event.currentTarget
    const formData = new FormData(form)

    setStatus('sending')
    setErrorMessage('')

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(Object.fromEntries(formData.entries())),
      })

      const result = (await response.json()) as { message?: string }

      if (!response.ok) {
        throw new Error(result.message || 'Your message could not be sent. Please try again.')
      }

      form.reset()
      setRecipientID(recipients[0]?.id ?? '')
      setStatus('success')
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Your message could not be sent. Please try again.',
      )
      setStatus('error')
    }
  }

  if (recipients.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-muted/35 p-8 sm:p-10">
        <p className="font-serif text-2xl font-semibold text-foreground">
          Contact options are being prepared.
        </p>
        <p className="mt-4 leading-7 text-muted-foreground">
          Please check back soon or visit the parish office during regular office hours.
        </p>
      </div>
    )
  }

  if (status === 'success') {
    return (
      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-8 sm:p-10" role="status">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check aria-hidden="true" className="h-6 w-6" strokeWidth={1.75} />
        </span>
        <h2 className="mt-6 font-serif text-3xl font-semibold text-foreground">
          {confirmationHeading}
        </h2>
        <p className="mt-4 max-w-xl text-lg leading-8 text-muted-foreground">
          {confirmationMessage}
        </p>
        <button
          type="button"
          className="mt-7 font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
          onClick={() => setStatus('idle')}
        >
          Send another message
        </button>
      </div>
    )
  }

  const isSending = status === 'sending'

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div>
        <label className="text-sm font-semibold text-foreground" htmlFor="contact-recipient">
          Send this message to <span aria-hidden="true">*</span>
        </label>
        <select
          id="contact-recipient"
          name="recipient"
          className={fieldClassName}
          disabled={isSending}
          required
          value={recipientID}
          onChange={(event) => setRecipientID(event.target.value)}
        >
          {recipients.map((recipient) => (
            <option key={recipient.id} value={recipient.id}>
              {recipient.label}
            </option>
          ))}
        </select>
        {selectedRecipient?.description ? (
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {selectedRecipient.description}
          </p>
        ) : null}
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className="text-sm font-semibold text-foreground" htmlFor="contact-name">
            Full name <span aria-hidden="true">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            className={fieldClassName}
            disabled={isSending}
            maxLength={120}
            required
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-foreground" htmlFor="contact-email">
            Email address <span aria-hidden="true">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            className={fieldClassName}
            disabled={isSending}
            maxLength={254}
            required
          />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className="text-sm font-semibold text-foreground" htmlFor="contact-phone">
            Phone number <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            className={fieldClassName}
            disabled={isSending}
            maxLength={40}
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-foreground" htmlFor="contact-subject">
            Subject <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            className={fieldClassName}
            disabled={isSending}
            maxLength={160}
          />
        </div>
      </div>

      <div>
        <label className="text-sm font-semibold text-foreground" htmlFor="contact-message">
          Message <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          className={`${fieldClassName} min-h-44 resize-y`}
          disabled={isSending}
          maxLength={5000}
          required
          rows={7}
        />
      </div>

      <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" autoComplete="off" tabIndex={-1} />
      </div>

      {status === 'error' ? (
        <p
          className="rounded-md border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          role="alert"
        >
          {errorMessage}
        </p>
      ) : null}

      <button
        type="submit"
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-primary px-7 py-3 font-semibold text-primary-foreground shadow-sm transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-wait disabled:translate-y-0 disabled:opacity-60"
        disabled={isSending}
      >
        {isSending ? 'Sending…' : 'Send Message'}
        {!isSending ? (
          <ArrowRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
        ) : null}
      </button>
    </form>
  )
}
