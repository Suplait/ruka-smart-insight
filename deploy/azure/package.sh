#!/usr/bin/env bash
set -euo pipefail
# API runtime uses Node built-ins. Include its local imports without the checkout.
tar -czf "${1:?archive path required}" \
  dist package.json .prices-frame.json scripts/prices api services/sii-exchange src/content/retiredWebinar.mjs scripts/suppliers/poc/{artifacts,delivery}.mjs
