# Lift-and-land development setup

This setup runs the production application source in Docker with a separate local PostgreSQL database and media volume. It is intended for WSL 2 with Ubuntu and Docker Desktop's WSL integration, or native Ubuntu with Docker Engine and the Compose plugin. It does not publish or modify the production service.

## Requirements

- Windows 11 (or supported Windows 10) with WSL 2 and an Ubuntu distribution, or Ubuntu Linux
- Docker Desktop with WSL integration enabled for Ubuntu, or Docker Engine plus the Docker Compose plugin
- Git

Keep the checkout in the Ubuntu filesystem (for example `~/src/church-website-production`) for better file watching and performance.

## First install

From the repository root:

```bash
cp .env.lift-n-land.example .env.lift-n-land
```

Edit `.env.lift-n-land`. Use fresh local-only secrets; do not copy production secrets into this file. If port 3000 or 5432 is already in use, change `LIFT_APP_PORT` or `LIFT_POSTGRES_PORT`.

If an authorized PostgreSQL plain-text dump should be the initial database, copy it to `lift-n-land/initial-data/01-initial.sql` before the first start. Files with `.sql`, `.sql.gz`, or supported PostgreSQL init script extensions are executed by the Postgres image only when it initializes a new empty volume. SQL dumps can contain personal and confidential information. Keep the dump out of Git and distribute it separately through an approved secure method. The repository ignores SQL dump files.

Start the development stack:

```bash
docker compose --env-file .env.lift-n-land -f docker-compose.lift-n-land.yml -p lift-n-land up -d
```

The app container installs the exact locked pnpm dependencies. Apply any migrations not already recorded by the restored database:

```bash
docker compose --env-file .env.lift-n-land -f docker-compose.lift-n-land.yml -p lift-n-land exec app pnpm payload migrate
```

Open `http://localhost:3000` and `/admin`. Without a database dump, apply migrations first and create the first administrator in Payload. With a production dump, existing accounts are restored; use the appropriate authorized account.

## Daily use

```bash
docker compose --env-file .env.lift-n-land -f docker-compose.lift-n-land.yml -p lift-n-land up -d
docker compose --env-file .env.lift-n-land -f docker-compose.lift-n-land.yml -p lift-n-land logs -f app
```

Stop containers with `down`. Persistent database and media remain in named Docker volumes. To remove all local database, uploaded media, and installed dependencies and start fresh, run `down -v`. This permanently deletes those local volumes.

## Moving to another computer

Push the repository to a private GitHub repository, or download its source archive. On the new computer, install the requirements, clone/extract the project, copy `.env.lift-n-land.example` to `.env.lift-n-land`, and use the first-install steps above. Move a database with `pg_dump`/`pg_restore` or an authorized SQL dump and transfer uploaded media separately; Docker volumes are not part of a Git checkout or source archive. Never commit `.env.lift-n-land`, database dumps, or production credentials.

The committed `src/migrations` directory is the schema history. Make schema changes with Payload migrations and apply them with `pnpm payload migrate` in the app container. Do not enable Payload schema push against a production clone.
