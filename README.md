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

The app can run on a Linux server with Docker Compose instead of Vercel. Compose runs the standalone Next.js image, PostgreSQL, and Cloudflare Tunnel. The database and uploaded media use persistent Docker volumes. The project uses pnpm exclusively for development and image builds.

### First setup

1. Install Docker Engine and the Docker Compose plugin on the server, then clone this repository there.
2. Run `cp .env.example .env.production`. Set strong, unique values for `PAYLOAD_SECRET`, `VSL_DATA_ENCRYPTION_KEY`, `CRON_SECRET`, and `PREVIEW_SECRET`. Set `NEXT_PUBLIC_SERVER_URL` to the public HTTPS domain. Configure SMTP and the VSL public URL as needed. Add `POSTGRES_PASSWORD` and `CLOUDFLARE_TUNNEL_TOKEN`. Use a long alphanumeric database password so it can be inserted safely into the database URL. Leave `BLOB_READ_WRITE_TOKEN` empty; this deployment stores uploads on the persistent local media volume.
3. In Cloudflare Zero Trust, create a remotely managed tunnel. Add a public hostname and point it to `http://app:3000`. Put the tunnel token in `.env.production` as `CLOUDFLARE_TUNNEL_TOKEN`.
4. Optionally set `POSTGRES_USER` and `POSTGRES_DB`; defaults are `church_website`.
5. Start the stack:

   ```sh
   docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
   ```

   The app applies committed Payload migrations before starting. Check startup with `docker compose --env-file .env.production -f docker-compose.prod.yml logs -f app`.
6. Create the first administrator at `/admin`, then configure the Contact Page recipients in Payload Admin.

### Updating

From the repository directory on the server, pull the desired GitHub commit and rebuild:

```sh
git pull --ff-only
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
```

The app container runs migrations on startup. Back up PostgreSQL and the `media_data` volume regularly and before upgrades. Keep `.env.production` outside Git and restrict access to it; it contains database, encryption, mail, and tunnel credentials. Cloudflare Tunnel is the only public ingress in this Compose setup; the app and database ports are not published on the host.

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
