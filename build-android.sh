#!/bin/bash

set -e

echo "=== Schritt 1: Build erstellen ==="
npm run build

echo ""
echo "=== Schritt 2: Android Platform hinzufügen ==="
npx cap add android --yes || echo "Android bereits vorhanden"

echo ""
echo "=== Schritt 3: Sync mit Android ==="
npx cap sync android

echo ""
echo "=== Schritt 4: Debug APK bauen ==="
cd android
./gradlew assembleDebug

echo ""
echo "=== Fertig! ==="
echo "APK befindet sich unter: android/app/build/outputs/apk/debug/app-debug.apk"
ls -lh app/build/outputs/apk/debug/app-debug.apk

