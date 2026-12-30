#!/usr/bin/env bash

set -euo pipefail

COMMIT="a5ed4ab3749fc3d79eec6ba3926808fe6c8c6997"
BASE="https://raw.githubusercontent.com/vtex/openapi-schemas/${COMMIT}"

mkdir -p schemas

curl -fsSL \
  "${BASE}/VTEX%20-%20Intelligent%20Search%20API%20-%20v1.json" \
  -o schemas/intelligent-search-v1.json

curl -fsSL \
  "${BASE}/VTEX%20-%20Checkout%20API.json" \
  -o schemas/checkout.json
