#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
test "$(id -u)" = 0
for file in origin.pem origin.key origin-ca.pem api.env; do
  test -s "/etc/ruka-smart-insight/$file"
done
mise_bin=$(command -v mise)
test -x "$mise_bin"
cd ../..
export MISE_DATA_DIR=/opt/ruka-smart-insight/mise
export MISE_CONFIG_DIR=/opt/ruka-smart-insight/mise-config
"$mise_bin" trust mise.toml
"$mise_bin" install
node_bin=$("$mise_bin" which node)
[[ $node_bin == "$MISE_DATA_DIR"/installs/node/*/bin/node ]]
cd deploy/azure
id ruka-smart-insight >/dev/null 2>&1 ||
  useradd --system --user-group --create-home --home-dir /var/lib/ruka-smart-insight --shell /bin/bash ruka-smart-insight
install -d -m 0755 -o ruka-smart-insight -g ruka-smart-insight /var/www/ruka-smart-insight
install -d -m 0755 /opt/ruka-smart-insight /etc/ruka-smart-insight
chmod 600 /etc/ruka-smart-insight/{origin.key,api.env}

install -m 0644 server.mjs /opt/ruka-smart-insight/
sed "s|@NODE@|$node_bin|" ruka-smart-insight.service > /etc/systemd/system/ruka-smart-insight.service
install -m 0644 site.conf delivery.conf /etc/ruka-smart-insight/
"$node_bin" nginx-rules.mjs > /etc/ruka-smart-insight/rules.conf
install -m 0644 vhost.conf /etc/nginx/sites-available/ruka-smart-insight
enabled=/etc/nginx/sites-enabled/ruka-smart-insight
if [[ -L $enabled ]]; then
  nginx -t
else
  ln -s /etc/nginx/sites-available/ruka-smart-insight "$enabled"
  if ! nginx -t; then
    unlink "$enabled"
    exit 1
  fi
fi
systemctl daemon-reload
systemctl enable --now ruka-smart-insight
systemctl reload nginx
