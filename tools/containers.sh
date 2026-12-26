#!/bin/sh
# Counts the containers for the start page: containers.sh <file>
# Run it every minute on the host, as somebody who may use docker. That way the page itself needs no access to docker.
# The file is overwritten and never replaced, because exactly this file is mounted into the container.
set -eu
containers=$(docker ps --all --format '{{.State}} {{.Status}}')
counts=$(printf '%s\n' "$containers" | awk -v now="$(date +%s)" '
  NF { total++ }
  $1 == "running" { running++ }
  $1 == "restarting" || $1 == "dead" || /\(unhealthy\)/ { ill++ }
  END { printf "{\"time\": %d, \"total\": %d, \"running\": %d, \"ill\": %d}", now, total, running, ill }')
printf '%s\n' "$counts" > "$1"
