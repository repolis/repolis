#!/bin/sh
set -eu
cd "$(dirname "$0")"

running_images() { docker compose images -q | sort; }

before=$(running_images)
pull_log=$(docker compose pull 2>&1) || { echo "$pull_log"; exit 1; }
up_log=$(docker compose up -d --remove-orphans 2>&1) || { echo "$up_log"; exit 1; }
after=$(running_images)
[ "$before" = "$after" ] && exit 0

docker image prune -f >/dev/null
revision=$(docker inspect -f '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$(docker compose ps -q backend)")
echo "$(date -Iseconds) updated to $revision"
