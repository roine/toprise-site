#!/bin/bash
# Tell Bing (and other IndexNow engines) that pages changed. Run after pushing.
# With no arguments it sends every URL in the sitemap. The key file is /b5d9dbffe7a7a7e17d441ac5d4bc6d2c.txt.
set -euo pipefail
cd "$(dirname "$0")/.."
KEY=b5d9dbffe7a7a7e17d441ac5d4bc6d2c
URLS=${*:-$(grep -o '<loc>[^<]*' sitemap.xml | sed 's/<loc>//')}
LIST=$(printf '"%s",' $URLS | sed 's/,$//')
curl -s -o /dev/null -w "IndexNow: %{http_code}\n" -H 'Content-Type: application/json; charset=utf-8' \
  -d "{\"host\":\"toprise.app\",\"key\":\"$KEY\",\"keyLocation\":\"https://toprise.app/$KEY.txt\",\"urlList\":[$LIST]}" \
  https://api.indexnow.org/indexnow
