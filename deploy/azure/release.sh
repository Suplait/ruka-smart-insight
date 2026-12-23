#!/usr/bin/env bash
set -euo pipefail
umask 022
root=${RUKA_ROOT:-/var/www/ruka-smart-insight}
id=${1:?release ID required}
[[ $id =~ ^[a-zA-Z0-9][a-zA-Z0-9._-]*$ ]]
mkdir -p "$root/releases" "$root/shared/assets"
exec 9>"$root/.deploy.lock"
flock 9

# /precios-mayoristas lives in shared/precios, where a daily job fills it (docs/precios-mayoristas.md). A release only
# renders the stored prices with its own header, footer and assets. The first one also loads ODEPA's history.
render_prices() {
  local run="$1/scripts/prices/run.sh" store="$root/shared/precios" mode=--render
  [[ -f $run ]] || return 0
  [[ -s $store/datos/estado.json ]] || mode=--seed
  bash "$run" "$store" "$mode"
}

if [[ ${2:-} == --rollback ]]; then
  test -s "$root/releases/$id/dist/index.html"
  render_prices "$root/releases/$id" || echo "The price pages keep the frame of the newer release." >&2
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
  if [[ -d $stage/scripts/prices ]]; then
    # Without new pages the ones on show stay, with the assets of their release. Whoever publishes reads the failure here.
    render_prices "$stage" || [[ -e $root/shared/precios/publicado/html/index.html ]] || exit 1
    mkdir -p "$stage/dist/readable"
    ln -s "$root/shared/precios/publicado/html" "$stage/dist/precios-mayoristas"
    ln -s "$root/shared/precios/publicado/md" "$stage/dist/readable/precios-mayoristas"
    ln -s "$root/shared/precios/publicado/md/index.md" "$stage/dist/readable/precios-mayoristas.md"
  fi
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
  prices=200
  [[ -e $root/current/scripts/prices ]] || prices=404
  # The download of the prices answers 405 to a visit when the server knows it and has its key (docs/precios-mayoristas.md).
  if [[ $(probe /) != 200 || $(probe /proveedores) != 200 || $(probe /webinar) != 410 || $(probe /precios-mayoristas/papa) != "$prices" ||
    ( -e $root/current/api/prices/download.js && $(probe /api/prices/download) != 405 ) ]]; then
    if [[ -n $previous ]]; then
      swap "$previous"
      render_prices "$root/$previous" || echo "The price pages keep the frame of the release that failed." >&2
    else
      unlink "$root/current"
    fi
    echo "Origin smoke check failed. Release was reverted." >&2
    exit 1
  fi
fi
