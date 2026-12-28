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

   Compose runs committed Payload migrations in a short-lived container before starting the app. Check startup with `docker compose --env-file .env.production -f docker-compose.prod.yml logs -f migrate app`.
6. Create the first administrator at `/admin`, then configure the Contact Page recipients in Payload Admin.

### Merged group songbooks

Calendar Hymn Sets can store an optional songbook filename. Combining the selected hymns creates a PDF in Media storage and updates the Group Songbook PDF link. Re-merging replaces the previously generated Media file for that song set.

### Automatic production deployment

The GitHub Actions workflow runs quality checks for pull requests and pushes to `main`. After the checks pass on `main`, it can deploy the exact tested commit to the GMKtec using a self-hosted GitHub Actions runner. Pull requests never run on the production runner.

To enable the deployment job:

1. Prepare the GMKtec as described above, using a private, stable checkout path such as `/opt/church-website`. Keep `.env.production` in that checkout and verify a manual deployment works before enabling automation.
2. Create a dedicated Linux user for the GitHub Actions runner. Install and configure a repository-level self-hosted runner from **GitHub → Settings → Actions → Runners → New self-hosted runner**. Choose Linux x64 and add the label `production` to the labels in GitHub's setup command. Install the runner as a service for the dedicated user.
3. Give the runner user read access to the production checkout and GitHub repository, and Docker access. The checkout's `origin` must be fetchable by the runner user; use a read-only SSH deploy key for a private repository. The runner needs to be able to run Docker Compose against `.env.production`.
4. In **GitHub → Settings → Secrets and variables → Actions → Variables**, add `CHURCH_WEBSITE_DEPLOY_DIR` with the checkout path (for example, `/opt/church-website`).
5. Protect `main` with pull requests and required CI checks. Only merge reviewed changes: the production runner has access to Docker and can modify the live stack.

The workflow deploys only after the `quality` job passes on a push to `main`. It refuses to deploy if the server checkout has local changes or if its commit does not match the tested GitHub commit. Deployments are serialized. The first deployment can also be started manually with the command below.

### Operations Dashboard

The administrator-only Operations Dashboard is available at `/admin/operations`. It brings together the live-site check, monitored production containers, recent `main` commits and Actions runs, open pull requests, and Vercel preview links. It is read-only; CI, GitHub, and Vercel remain the sources of truth for changes and deployments.

### Site Analytics (Cloudflare Web Analytics)

Cookieless public traffic and Core Web Vitals tracking is supported via Cloudflare Web Analytics:

1. In the Cloudflare dashboard, open **Analytics & Logs → Web Analytics → Add a site** for `chungnhan.org` (choose **Manual setup** / disable automatic edge injection so `/admin` pages are not tracked and visits are not double-counted).
2. Copy the `token` value from Cloudflare's JS snippet and add `CLOUDFLARE_WEB_ANALYTICS_TOKEN=<token>` to `.env.production`.
3. Recreate the production `app` container (`docker compose --env-file .env.production -f docker-compose.prod.yml up -d app`). The token is read at runtime on public frontend routes only, and is automatically skipped on `localhost` and in draft preview mode.

To enable private-repository details, create a fine-grained GitHub token restricted to this repository with **read-only** permissions for Actions, Checks, Contents, Issues, and Pull requests. Add it as `GITHUB_READ_TOKEN` in `.env.production`; optionally set `OPERATIONS_GITHUB_REPOSITORY` if the repository name changes. Never commit the token. Recreate the production app container after changing its environment.

Container status is collected by an internal monitor. The app receives only sanitized names, states, and health values. The Docker socket proxy and monitor have no published host ports; the app is not connected to the Docker socket network.

### Manual update and rollback

From the repository directory on the server, pull the desired GitHub commit and rebuild:

```sh
git pull --ff-only
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
```

The migration container runs before the app starts. Back up PostgreSQL and the `media_data` volume regularly and before upgrades. Keep `.env.production` outside Git and restrict access to it; it contains database, encryption, mail, and tunnel credentials. Cloudflare Tunnel is the only public ingress in this Compose setup; the app and database ports are not published on the host.

To roll back application code, revert the problematic commit on a branch and merge that revert to `main`; the normal quality and deployment workflow will then deploy it. Database migrations may require a forward fix, so restore a database backup only as a deliberate recovery action.

For normal local development, `pnpm dev` uses Webpack and PostgreSQL, and stores uploads in `public/media` when no Blob token is set. Payload's automatic schema push is disabled to protect local or production-cloned data; make schema changes through migrations and apply them with `pnpm payload migrate`. To run the local Docker Compose stack on host port 3001, set `APP_PORT=3001`. If host port 5432 is already in use, run it as a separate project with `APP_PORT=3001 POSTGRES_PORT=5433 docker compose -p church-website-local up -d` to publish the app on port 3001 and database on port 5433 while keeping its volumes isolated.

### Vercel pull request previews

Connect this GitHub repository to a Vercel project and enable its Git integration. Vercel can create Preview deployments for pull requests; keep `main` as its production branch, but do not assign `chungnhan.org` to Vercel when the GMKtec is serving the live domain. Configure Preview environment variables to use an isolated database and preview-only secrets. Vercel account and domain settings must be configured in its dashboard; they are not controlled by this repository.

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
