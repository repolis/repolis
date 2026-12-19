#!/bin/sh
# Run from cron on the host: pulls the images CI published for main and
# restarts whatever changed. Prints only when something was updated.
set -eu
cd "$(dirname "$0")"

running_images() { docker compose images -q | sort; }

before=$(running_images)
docker compose pull -q
docker compose up -d --remove-orphans --quiet-pull >/dev/null 2>&1
after=$(running_images)
[ "$before" = "$after" ] && exit 0

docker image prune -f >/dev/null
revision=$(docker inspect -f '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$(docker compose ps -q backend)")
echo "$(date -Iseconds) updated to $revision"
