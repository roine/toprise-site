#!/bin/sh
# Rebuild /device3d.js from src/device3d.js and bump the ?v= on it and on style.css so browsers fetch the new ones.
# Run it after any change to src/device3d.js or style.css.
# Needs three@0.187.0 and esbuild: run once `npm i --prefix /tmp/toprise-3d three@0.187.0 esbuild`,
# or point TOOLS at any folder whose node_modules has both.
set -e
cd "$(dirname "$0")/.."
TOOLS="${TOOLS:-/tmp/toprise-3d}"
NODE_PATH="$TOOLS/node_modules" "$TOOLS/node_modules/.bin/esbuild" src/device3d.js \
  --bundle --minify --format=esm --outfile=device3d.js --log-level=warning
V=$(shasum device3d.js | cut -c1-8)
sed -i '' -E "s#/device3d\.js(\?v=[a-z0-9]+)?\"#/device3d.js?v=$V\"#" index.html
# The stylesheet gets the same treatment on every page.
C=$(shasum style.css | cut -c1-8)
for f in index.html support/index.html privacy/index.html 404.html rental-inspection-checklist/index.html; do
  sed -i '' -E "s#/style\.css(\?v=[a-z0-9]+)?\"#/style.css?v=$C\"#" "$f"
done
echo "device3d.js built, v=$V; style.css v=$C"
