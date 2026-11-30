#!/usr/bin/env bash
# Rebuild the showcase page at localsr/showcase/ from a LocalSR tag (or any git ref).
# usage: tools/showcase/build.sh <path to a local-upscale checkout> [ref]
# The checkout is only read (git archive); the build runs in a temporary folder.
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
site="$(cd "$here/../.." && pwd)/localsr/showcase"
app="${1:?path to a local-upscale checkout}"
ref="${2:-v0.6.4-beta}"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

git -C "$app" archive "$ref" desktop src/localsr/core/edit_catalog.json | tar -x -C "$work"
mkdir -p "$work/desktop/src/showcase"
cp "$here"/src/showcase/* "$work/desktop/src/showcase/"
cp "$here/showcase.html" "$here/vite.showcase.config.ts" "$work/desktop/"
(cd "$work/desktop" && npm ci --no-audit --no-fund && npx vite build --config vite.showcase.config.ts)
python3 "$here/finish_page.py" "$work/desktop/dist-showcase" "$site"
