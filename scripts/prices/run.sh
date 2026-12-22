#!/usr/bin/env bash
# Runs update.mjs on the server, one at a time, with a limit of memory and of time. The daily job and release.sh both use it.
#   run.sh <store folder> [options of update.mjs]
set -euo pipefail
here=$(cd -P "$(dirname "${BASH_SOURCE[0]}")" && pwd)
store=$1
shift
mkdir -p "$store"
node=$(command -v node || find /opt/ruka-smart-insight/mise/installs/node -path '*/bin/node' | sort -V | tail -1)
exec flock -w 600 "$store/.lock" timeout -k 10 20m "$node" --max-old-space-size=450 "$here/update.mjs" --store "$store" "$@"
