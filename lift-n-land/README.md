# Lift-and-land development setup

This setup runs the application source in Docker with a separate local PostgreSQL database and media volume. It does not publish to, read from, or modify the production stack.

## Host prerequisites

The repository cannot install host-level Docker or WSL components. Install these prerequisites before cloning the repository:

### Windows 11 or supported Windows 10

1. In an elevated PowerShell window, install WSL 2 and Ubuntu:

   ```powershell
   wsl --install -d Ubuntu
   ```

2. Reboot if Windows asks.
3. Install Docker Desktop.
4. In Docker Desktop, enable **Settings > Resources > WSL Integration > Ubuntu**.
5. Open the Ubuntu terminal and verify:

   ```bash
   docker compose version
   ```

### Native Ubuntu

Install Docker Engine and the Docker Compose plugin using the official Docker documentation for your Ubuntu release.

### Required in Ubuntu

Install Git and OpenSSL, then verify Docker:

```bash
sudo apt update
sudo apt install -y git openssl
docker compose version
```

Keep the checkout in the Ubuntu filesystem, for example `~/src/church-website`, rather than under `/mnt/c`. This gives better file watching and performance.

## Clone and start

From the Ubuntu terminal:

```bash
mkdir -p ~/src
cd ~/src
git clone https://github.com/hieuliem/church-website.git church-website
cd church-website
./lift-n-land/setup.sh
```

The setup script:

- Creates `.env.lift-n-land` from the checked-in example.
- Generates fresh local-only database and application secrets.
- Starts PostgreSQL and the application.
- Installs the locked pnpm dependencies inside the app container.
- Runs Payload migrations before starting the development server.
- Waits for the application health check.

Open:

- App: `http://localhost:3000`
- Payload admin: `http://localhost:3000/admin`

On a fresh database, create the first administrator from `/admin`.

## Using an agent

The agent should operate from inside the Ubuntu terminal or a WSL-aware editor opened on the cloned repository. It can clone the repository and run the setup script only after Docker Desktop, WSL 2, Ubuntu, and Docker integration are already available.

For a handoff, ask the agent:

> Use `lift-n-land/README.md` to prepare this repository for local development. Install only repository-level dependencies, create the local environment, and start the Lift-and-land stack. Do not copy production secrets or modify the production stack.

The agent should not attempt to install Docker Desktop or WSL 2 from inside the repository.

## Custom ports

The defaults are:

- App: `3000`
- PostgreSQL: `5432`

If either port is already in use, edit `.env.lift-n-land` before starting:

```env
LIFT_APP_PORT=3001
LIFT_POSTGRES_PORT=5433
LIFT_SERVER_URL=http://localhost:3001
```

The setup script preserves an existing `.env.lift-n-land`; it does not overwrite it.

## Restoring a local database

An authorized PostgreSQL plain-text dump can be copied to `lift-n-land/initial-data/01-initial.sql` before the first start. SQL files with `.sql`, `.sql.gz`, or supported PostgreSQL initialization extensions run only when the PostgreSQL named volume is first created.

Database dumps can contain personal or confidential information. Keep dumps out of Git and distribute them only through an approved secure method. The repository ignores `*.sql`.

With a restored database, use the appropriate authorized account. The setup script still runs migrations before the app starts.

## Daily use

```bash
docker compose --env-file .env.lift-n-land -f docker-compose.lift-n-land.yml -p lift-n-land up -d
docker compose --env-file .env.lift-n-land -f docker-compose.lift-n-land.yml -p lift-n-land logs -f app
```

Stop the stack without deleting local data:

```bash
docker compose --env-file .env.lift-n-land -f docker-compose.lift-n-land.yml -p lift-n-land down
```

To delete the local database, media, and dependency volumes and start over:

```bash
docker compose --env-file .env.lift-n-land -f docker-compose.lift-n-land.yml -p lift-n-land down -v
```

`down -v` permanently deletes local data.

## Moving to another computer

Install the host prerequisites, clone the repository into the Ubuntu filesystem, and run `./lift-n-land/setup.sh`.

Move database data and uploaded media separately through an approved secure method. Docker named volumes are not part of a Git checkout. Never commit `.env.lift-n-land`, database dumps, production credentials, or uploaded media.

The committed `src/migrations` directory is the schema history. Make schema changes with Payload migrations and apply them with `pnpm payload migrate` in the app container. Do not enable Payload schema push against a production clone.
