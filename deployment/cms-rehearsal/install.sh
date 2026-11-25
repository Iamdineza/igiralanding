#!/usr/bin/env bash
set -euo pipefail
umask 077

cd "$(dirname "$0")"
gateway="$(curl -fsS --max-time 5 http://127.0.0.1:18182/healthz)"
[[ "$gateway" == "CMS rehearsal gateway" ]] || { echo 'Unexpected rehearsal gateway.' >&2; exit 1; }
systemctl is-active --quiet igira-cms-staging-publish.timer

if [[ ! -f .env ]]; then
  printf 'CMS_REVALIDATION_SECRET=%s\n' "$(openssl rand -hex 32)" > .env
fi
secret="$(sed -n 's/^CMS_REVALIDATION_SECRET=//p' .env)"
[[ "$secret" =~ ^[0-9a-f]{64}$ ]] || { echo 'Invalid rehearsal cache secret.' >&2; exit 1; }

docker compose config --quiet
docker compose up -d --build

verified=false
for attempt in $(seq 1 25); do
  if page="$(curl -fsS --max-time 4 http://127.0.0.1:18183/blog 2>/dev/null)" \
    && [[ "$page" == *"CMS Rehearsal Test"* ]]; then
    verified=true
    break
  fi
  sleep 1
done
if [[ "$verified" != true ]]; then
  docker compose logs --no-color --tail=20 landing >&2
  echo 'Rehearsal landing did not render the existing test article.' >&2
  exit 1
fi

mkdir -p /etc/igira
worker_env="$(mktemp /etc/igira/.cms-staging-publish.XXXXXX)"
trap 'rm -f -- "$worker_env"' EXIT
printf 'CMS_REVALIDATION_URL=http://127.0.0.1:18183/api/internal/cms/revalidate\nCMS_REVALIDATION_SECRET=%s\n' "$secret" > "$worker_env"
mv -f "$worker_env" /etc/igira/cms-staging-publish.env

systemctl start igira-cms-staging-publish.service
systemctl list-timers igira-cms-staging-publish.timer --no-pager
printf 'Rehearsal landing and worker configured on VPS loopback port 18183.\n'
