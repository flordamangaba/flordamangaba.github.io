#!/usr/bin/env bash
# Gera sitemap.xml com todas as páginas .html (exceto as marcadas com noindex).
set -e
cd "$(dirname "$0")"
SITE="https://flordamangaba.com"
HOJE=$(date +%Y-%m-%d)
{
  echo '<?xml version="1.0" encoding="UTF-8"?>'
  echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
  for f in index.html $(ls *.html | grep -v '^index.html$' | sort); do
    grep -qi 'noindex' "$f" && continue
    if [ "$f" = index.html ]; then url="$SITE/"; prio="1.0"; else url="$SITE/$f"; prio="0.7"; fi
    echo "  <url><loc>$url</loc><lastmod>$HOJE</lastmod><priority>$prio</priority></url>"
  done
  echo '</urlset>'
} > sitemap.xml
