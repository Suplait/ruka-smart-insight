#!/usr/bin/env bash
set -euo pipefail
umask 022
root=${RUKA_ROOT:-/var/www/ruka-smart-insight}
id=${1:?release ID required}
[[ $id =~ ^[a-zA-Z0-9][a-zA-Z0-9._-]*$ ]]
mkdir -p "$root/releases" "$root/shared/assets"
exec 9>"$root/.deploy.lock"
flock 9

if [[ ${2:-} == --rollback ]]; then
  test -s "$root/releases/$id/dist/index.html"
else
  stage=$(mktemp -d "$root/releases/.incoming.XXXXXX")
  trap 'if [[ -d $stage ]]; then find "$stage" -depth -delete; fi' EXIT
  tar --extract --gzip --no-same-owner --no-same-permissions --directory "$stage"
  test -s "$stage/dist/index.html"
  test -s "$stage/dist/sitemap.xml"
  test -s "$stage/api/webinar.js"
  test ! -e "$root/releases/$id"
  while IFS= read -r -d '' asset; do
    [[ ${asset##*/} =~ -[a-zA-Z0-9_-]{8}\.[a-zA-Z0-9]+$ ]] || continue
    target="$root/shared/assets/${asset##*/}"
    mkdir -p "$(dirname "$target")"
    if [[ -e $target ]]; then
      cmp -s "$asset" "$target"
    else
      mv "$asset" "$target"
    fi
  done < <(find "$stage/dist/assets" -maxdepth 1 -type f -print0)
  chmod 755 "$stage"
  mv -T "$stage" "$root/releases/$id"
fi

swap() {
  ln -sfn "$1" "$root/.next"
  mv -Tf "$root/.next" "$root/current"
}
previous=$(readlink "$root/current" || true)
swap "releases/$id"

if [[ -n ${RUKA_ORIGIN_IP:-} ]]; then
  probe() {
    curl --silent --show-error --max-time 10 --cacert /etc/ruka-smart-insight/origin-ca.pem \
      --resolve "www.ruka.ai:443:$RUKA_ORIGIN_IP" -o /dev/null -w '%{http_code}' "https://www.ruka.ai$1"
  }
  if [[ $(probe /) != 200 || $(probe /proveedores) != 200 || $(probe /webinar) != 410 ]]; then
    if [[ -n $previous ]]; then swap "$previous"; else unlink "$root/current"; fi
    echo "Origin smoke check failed. Release was reverted." >&2
    exit 1
  fi
fi
