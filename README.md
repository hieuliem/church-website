# CHỨNG NHÂN

## A Digital Parish Publication

> Crafted with faith. Designed with purpose. Built to bear witness.

CHỨNG NHÂN is the digital publication and online home of the Vietnamese Martyrs parish community.

It is a place where faith is encountered through beauty, story, worship, and community.

Every page should welcome.  
Every story should inspire.  
Every visitor should encounter hope.

## Before You Begin

Please read:

- CRAFTSMANSHIP.md

before making UI or UX changes.

Code explains how.

Craftsmanship explains why.

## Mission

To create a digital parish experience that inspires faith before it delivers information.

## Editorial Principles

### Witness Before Information

Tell stories before announcements.

### Beauty Leads to Truth

Every detail should exist for a reason.

### Sacred Simplicity

Remove anything that distracts from the message.

### Rhythm Before Density

Every page should breathe.

### Every Visitor Is a Pilgrim

We accompany people. We do not merely inform them.

## Development Principles

Before building a feature, ask:

1. Does it belong in CHỨNG NHÂN?
2. Can it be reused?
3. What emotion should it create?
4. Would it make a first-time visitor feel welcome?

If these questions cannot be answered clearly, design before coding.

## Editorial System

The interface is composed from reusable editorial building blocks:

- Editorial Signature
- Reflection Quote
- Article Meta
- Photo Caption
- Section Divider
- Editorial Heading
- Witness Story

## Technology

- Next.js
- Payload CMS
- PostgreSQL
- TypeScript
- Tailwind CSS
- Vercel

Technology supports the mission. It never defines it.

## Production Deployment

The intended production stack is Vercel, PostgreSQL, and Vercel Blob. The project uses pnpm exclusively.

Before the first deployment:

1. Create the production PostgreSQL database and set `DATABASE_URL`.
2. Connect a Vercel Blob store so Vercel provides `BLOB_READ_WRITE_TOKEN`.
3. Set every required value from `.env.example` in the deployment environment.
4. Use `pnpm run ci` as the deployment build command. It applies committed Payload migrations before building the site.
5. Copy the existing `public/media` files into Blob and preserve their filenames before opening the site to visitors.
6. Configure SMTP and verify the Contact Page recipients in Payload Admin before enabling the public contact form.

For normal local development, `pnpm dev` continues to use PostgreSQL and stores uploads in `public/media` when no Blob token is set.

## Documentation

- [Editorial Manifesto](docs/editorial/00-manifesto.md)
- [Design Principles](docs/editorial/01-design-principles.md)
- [Editorial System](docs/editorial/02-editorial-system.md)
- [Motion](docs/editorial/03-motion.md)
- [Typography](docs/editorial/04-typography.md)
- [Photography](docs/editorial/05-photography.md)
- [Voice and Tone](docs/editorial/06-voice-and-tone.md)
- [Covenant](docs/editorial/99-covenant.md)

---

> Crafted with faith. Designed with purpose. Built to bear witness.
