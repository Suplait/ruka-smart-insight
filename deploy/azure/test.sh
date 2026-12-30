#!/usr/bin/env bash
# Usage: test.sh [release.tar.gz]. Tests the archive about to be published; without one, it packages dist.
set -euo pipefail
archive=${1:+$(realpath "$1")}
node --test scripts/tools/sii-exchange-proxy.test.mjs
dir=$(mktemp -d)
nginx=${NGINX_BIN:-nginx}
port=${RUKA_TEST_PORT:-18745}
origin="http://127.0.0.1:$port"
cleanup() {
  if [[ -f $dir/nginx.pid ]]; then "$nginx" -p "$dir" -c nginx.conf -s stop; fi
  if [[ -n ${api_pid:-} ]]; then kill "$api_pid" 2>/dev/null || true; fi
  find "$dir" -ignore_readdir_race -depth -delete
}
trap cleanup EXIT

chmod 755 "$dir"
if [[ -z $archive ]]; then
  archive="$dir/release.tar.gz"
  deploy/azure/package.sh "$archive"
fi
# Prices of an invented history: the test never downloads from ODEPA.
node scripts/prices/fixture.mjs "$dir/site/shared/precios"
export RUKA_ROOT="$dir/site" RUKA_CURRENT="$dir/site/current" RUKA_SOCKET="$dir/api.sock"
deploy/azure/release.sh first < "$archive"
node deploy/azure/nginx-rules.mjs > "$dir/rules.conf"
sed -e "s|/var/www/ruka-smart-insight|$RUKA_ROOT|g" -e "s|/run/ruka-smart-insight/api.sock|$RUKA_SOCKET|g" \
  deploy/azure/delivery.conf > "$dir/delivery.conf"
cat > "$dir/nginx.conf" <<CONFIG
pid $dir/nginx.pid;
error_log stderr;
events {}
http {
    include ${NGINX_MIME_TYPES:-/etc/nginx/mime.types};
    include $dir/rules.conf;
    include $PWD/deploy/azure/site.conf;
    access_log off;
    client_body_temp_path $dir/client;
    proxy_temp_path $dir/proxy;
    fastcgi_temp_path $dir/fastcgi;
    uwsgi_temp_path $dir/uwsgi;
    scgi_temp_path $dir/scgi;
    server {
        listen 127.0.0.1:$port;
        include $dir/delivery.conf;
    }
}
CONFIG
env -u SUPPLIER_API_ORIGIN -u SUPPLIER_API_TOKEN -u VERCEL_ENV -u SUPPLIER_POC_ENABLED \
  PRICE_DOWNLOADS_TOKEN=test PRICE_DOWNLOADS_URL=http://127.0.0.1:9 node deploy/azure/server.mjs &
api_pid=$!
for _ in {1..50}; do
  [[ -S $RUKA_SOCKET ]] && break
  sleep .1
done
test -S "$RUKA_SOCKET"
"$nginx" -p "$dir" -c nginx.conf -t
"$nginx" -p "$dir" -c nginx.conf
node deploy/azure/test-http.mjs "$origin"
node scripts/validate-discovery-delivery.mjs "$origin"
# Simulate HTML from the previous deployment referencing a chunk absent from the new archive.
# Supplier pages play no part in this swap and are most of the archive: leave them out.
old_asset=$(find dist/assets -mindepth 1 -maxdepth 1 -name '*.js' -print -quit)
tar --exclude="$old_asset" --exclude=dist/proveedores --exclude=dist/supplier-data -czf "$dir/second.tar.gz" \
  dist package.json .prices-frame.json scripts/prices api services/sii-exchange src/content/retiredWebinar.mjs scripts/suppliers/poc/{artifacts,delivery}.mjs
deploy/azure/release.sh second < "$dir/second.tar.gz"
curl -fsS "$origin/${old_asset#dist/}" | cmp "$old_asset" -
test "$(readlink "$RUKA_CURRENT")" = releases/second
deploy/azure/release.sh first --rollback
test "$(readlink "$RUKA_CURRENT")" = releases/first
node deploy/azure/test-http.mjs "$origin"
