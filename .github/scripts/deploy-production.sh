#!/usr/bin/env bash
set -Eeuo pipefail

: "${CHURCH_WEBSITE_DEPLOY_DIR:?Set the GitHub repository variable CHURCH_WEBSITE_DEPLOY_DIR to the production checkout path}"
: "${GITHUB_SHA:?This script must run from a GitHub Actions workflow}"

if [[ ! -d "$CHURCH_WEBSITE_DEPLOY_DIR/.git" ]]; then
  echo "Production checkout not found: $CHURCH_WEBSITE_DEPLOY_DIR" >&2
  exit 1
fi

if [[ -n "$(git -C "$CHURCH_WEBSITE_DEPLOY_DIR" status --porcelain)" ]]; then
  echo "Production checkout has local changes; refusing to deploy over them." >&2
  exit 1
fi

echo "Deployment started at $(TZ=America/New_York date '+%Y-%m-%d %H:%M:%S %Z') (Eastern time)."

git -C "$CHURCH_WEBSITE_DEPLOY_DIR" fetch --prune origin main
git -C "$CHURCH_WEBSITE_DEPLOY_DIR" switch main
git -C "$CHURCH_WEBSITE_DEPLOY_DIR" merge --ff-only FETCH_HEAD

deployed_sha="$(git -C "$CHURCH_WEBSITE_DEPLOY_DIR" rev-parse HEAD)"
if [[ "$deployed_sha" != "$GITHUB_SHA" ]]; then
  echo "Expected to deploy $GITHUB_SHA, but checkout is at $deployed_sha." >&2
  exit 1
fi

cd "$CHURCH_WEBSITE_DEPLOY_DIR"
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build --remove-orphans

echo "Deployed $deployed_sha to the GMKtec production stack."
echo "Deployment completed at $(TZ=America/New_York date '+%Y-%m-%d %H:%M:%S %Z') (Eastern time)."
