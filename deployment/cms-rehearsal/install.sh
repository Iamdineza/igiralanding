#!/usr/bin/env bash
set -euo pipefail
umask 077

cd "$(dirname "$0")"
gateway="$(curl -fsS --max-time 5 http://127.0.0.1:18182/healthz)"
[[ "$gateway" == "CMS rehearsal gateway" ]] || { echo 'Unexpected rehearsal gateway.' >&2; exit 1; }
systemctl is-active --quiet igira-cms-staging-publish.timer

worker_config=/etc/igira/cms-staging-publish.env
secret="$(sed -n 's/^CMS_REVALIDATION_SECRET=//p' "$worker_config" 2>/dev/null || true)"
if [[ -z "$secret" && -f .env ]]; then
  secret="$(sed -n 's/^CMS_REVALIDATION_SECRET=//p' .env)"
fi
secret="${secret:-$(openssl rand -hex 32)}"
[[ "$secret" =~ ^[0-9a-f]{64}$ ]] || { echo 'Invalid rehearsal cache secret.' >&2; exit 1; }

public_key="$(python3 - /home/igiraadmin/igira-staging-prep-20261106/deployment/staging/.env.staging <<'PYCODE'
import base64, json, re, sys
from pathlib import Path
matches = re.findall(r"^ANON_KEY=(.+)$", Path(sys.argv[1]).read_text(), re.M)
try:
    key, = matches
    key = key.strip().strip(chr(34) + chr(39))
    if not re.fullmatch(r"[\w-]+\.[\w-]+\.[\w-]+", key, re.ASCII):
        raise ValueError()
    payload = key.split(".")[1]
    if json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))["role"] != "anon":
        raise ValueError()
except (ValueError, KeyError, TypeError):
    sys.exit("Expected a rehearsal anon JWT.")
print(key)
PYCODE
)"
env_tmp="$(mktemp .env.XXXXXX)"
printf 'CMS_REVALIDATION_SECRET=%s\nCMS_PUBLIC_API_KEY=%s\n' "$secret" "$public_key" > "$env_tmp"
mv -f "$env_tmp" .env

docker compose config --quiet
docker compose up -d --build

verified=false
for attempt in $(seq 1 25); do
  if page="$(curl -fsS --max-time 4 http://127.0.0.1:18183/blog 2>/dev/null)" \
    && [[ "$page" == *"CMS Rehearsal Test"* && "$page" == *"Good preparation"* && "$page" == *"More to explore"* ]]; then
    verified=true
    break
  fi
  sleep 1
done
if [[ "$verified" != true ]]; then
  docker compose logs --no-color --tail=20 landing >&2
  echo 'Rehearsal landing did not render the redesigned blog and existing test article.' >&2
  exit 1
fi

article="$(curl -fsS --max-time 10 http://127.0.0.1:18183/blog/cms-scheduler-rehearsal)"
[[ "$article" == *"Back to blog"* ]]
image="$(printf '%s' "$article" | python3 -c 'import re, sys; match = re.search(r"src=\"(/blog/media/[a-f0-9-]{36}\.webp)\"", sys.stdin.read()); print(match[1] if match else "")')"
[[ -n "$image" ]] || { echo 'The published rehearsal article is missing its uploaded image.' >&2; exit 1; }
content_type="$(curl -fsS --max-time 10 -o /dev/null -w '%{content_type}' "http://127.0.0.1:18183$image")"
[[ "$content_type" == image/webp ]]
sitemap="$(curl -fsS --max-time 10 http://127.0.0.1:18183/sitemap.xml)"
[[ "$sitemap" == *'/blog/cms-scheduler-rehearsal'* && "$sitemap" == *'/blog/right-of-way-rwanda'* ]]

mkdir -p /etc/igira
worker_env="$(mktemp /etc/igira/.cms-staging-publish.XXXXXX)"
trap 'rm -f -- "$worker_env"' EXIT
printf 'CMS_REVALIDATION_URL=http://127.0.0.1:18183/api/internal/cms/revalidate\nCMS_REVALIDATION_SECRET=%s\n' "$secret" > "$worker_env"
mv -f "$worker_env" /etc/igira/cms-staging-publish.env

systemctl start igira-cms-staging-publish.service
systemctl list-timers igira-cms-staging-publish.timer --no-pager
printf 'Rehearsal landing and worker configured on VPS loopback port 18183.\n'
