#!/bin/bash
# מוודא שמספר הגרסה זהה ב-index.html וב-service-worker.js.
# חוסר התאמה גורם לכך שעדכונים לא מגיעים למכשיר, או שחיווי ה-offline נתקע.
cd "$(dirname "$0")"
APP=$(grep -o "APP_VERSION = '[0-9.]*'" index.html | grep -o "[0-9]\+\.[0-9]\+")
SW=$(grep -o "CACHE = 'fdp-v[0-9.]*'" service-worker.js | grep -o "[0-9]\+\.[0-9]\+")
echo "index.html      : $APP"
echo "service-worker.js: $SW"
if [ "$APP" = "$SW" ] && [ -n "$APP" ]; then
  echo "✓ תואם"
else
  echo "✗ אי-התאמה — יש לתקן לפני דחיפה"
  exit 1
fi
