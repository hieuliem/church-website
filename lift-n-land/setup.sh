#!/usr/bin/env bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd -- "$SCRIPT_DIR/.." && pwd)"
ENV_FILE="$REPO_ROOT/.env.lift-n-land"
ENV_EXAMPLE="$REPO_ROOT/.env.lift-n-land.example"
COMPOSE_FILE="$REPO_ROOT/docker-compose.lift-n-land.yml"

cd "$REPO_ROOT"

if ! docker compose version >/dev/null 2>&1; then
  echo "Docker Compose is unavailable. Install Docker Desktop with WSL integration, or Docker Engine with the Compose plugin." >&2
  exit 1
fi

if ! command -v openssl >/dev/null 2>&1; then
  echo "OpenSSL is unavailable. Install it with: sudo apt install -y openssl" >&2
  exit 1
fi

if [[ ! -f "$ENV_FILE" ]]; then
  cp "$ENV_EXAMPLE" "$ENV_FILE"

  LIFT_DB_PASSWORD="$(openssl rand -hex 24)"
  PAYLOAD_SECRET="$(openssl rand -hex 32)"
  VSL_DATA_ENCRYPTION_KEY="$(openssl rand -base64 32)"
  CRON_SECRET="$(openssl rand -hex 32)"
  PREVIEW_SECRET="$(openssl rand -hex 32)"

  sed -i \
    -e "s|^LIFT_DB_PASSWORD=.*|LIFT_DB_PASSWORD=$LIFT_DB_PASSWORD|" \
    -e "s|^PAYLOAD_SECRET=.*|PAYLOAD_SECRET=$PAYLOAD_SECRET|" \
    -e "s|^VSL_DATA_ENCRYPTION_KEY=.*|VSL_DATA_ENCRYPTION_KEY=$VSL_DATA_ENCRYPTION_KEY|" \
    -e "s|^CRON_SECRET=.*|CRON_SECRET=$CRON_SECRET|" \
    -e "s|^PREVIEW_SECRET=.*|PREVIEW_SECRET=$PREVIEW_SECRET|" \
    "$ENV_FILE"

  echo "Created .env.lift-n-land with fresh local-only secrets."
elif grep -q 'replace_with' "$ENV_FILE"; then
  echo ".env.lift-n-land still contains placeholder secrets. Replace them before starting." >&2
  exit 1
fi

chmod 600 "$ENV_FILE"

docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" -p lift-n-land up -d --wait --wait-timeout 300

LIFT_APP_PORT="${LIFT_APP_PORT:-$(sed -n 's/^LIFT_APP_PORT=//p' "$ENV_FILE")}"
LIFT_APP_PORT="${LIFT_APP_PORT:-3000}"

echo "Lift-and-land is ready."
echo "App: http://localhost:$LIFT_APP_PORT"
echo "Admin: http://localhost:$LIFT_APP_PORT/admin"
