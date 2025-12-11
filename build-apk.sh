#!/bin/bash

echo "=== Android APK Build ==="
echo ""

# Finde Java 17 oder höher
JAVA_17_HOME=""

# Methode 1: java_home Tool
JAVA_17_HOME=$(/usr/libexec/java_home -v 17 2>/dev/null)
if [ -z "$JAVA_17_HOME" ]; then
    JAVA_17_HOME=$(/usr/libexec/java_home -v 1.17 2>/dev/null)
fi

# Methode 2: Suche in JavaVirtualMachines
if [ -z "$JAVA_17_HOME" ]; then
    for jdk in /Library/Java/JavaVirtualMachines/*/Contents/Home; do
        if [ -d "$jdk" ]; then
            VERSION=$("$jdk/bin/java" -version 2>&1 | head -1 | grep -oE 'version "1[7-9]|version "2[0-9]')
            if [ -n "$VERSION" ]; then
                JAVA_17_HOME="$jdk"
                break
            fi
        fi
    done
fi

# Methode 3: Suche nach Temurin/Adoptium
if [ -z "$JAVA_17_HOME" ]; then
    for jdk in /Library/Java/JavaVirtualMachines/*/Contents/Home; do
        if [ -d "$jdk" ] && [[ "$jdk" == *"17"* ]] || [[ "$jdk" == *"temurin"* ]]; then
            JAVA_17_HOME="$jdk"
            break
        fi
    done
fi

if [ -z "$JAVA_17_HOME" ]; then
    echo "❌ Java 17 nicht gefunden!"
    echo ""
    echo "Bitte installieren Sie Java 17:"
    echo "1. Öffnen Sie: /tmp/openjdk17.pkg"
    echo "   Oder laden Sie es herunter von: https://adoptium.net/temurin/releases/?version=17"
    echo "2. Installieren Sie das Paket"
    echo "3. Führen Sie dieses Script erneut aus"
    exit 1
fi

echo "✅ Java gefunden: $JAVA_17_HOME"
export JAVA_HOME="$JAVA_17_HOME"
export PATH="$JAVA_HOME/bin:$PATH"

echo ""
echo "Java-Version:"
"$JAVA_HOME/bin/java" -version 2>&1 | head -3

echo ""
echo "=== Starte APK Build ==="
cd "$(dirname "$0")/android"

./gradlew assembleDebug

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Build erfolgreich!"
    echo ""
    APK_PATH="app/build/outputs/apk/debug/app-debug.apk"
    if [ -f "$APK_PATH" ]; then
        echo "APK befindet sich unter:"
        echo "$(pwd)/$APK_PATH"
        ls -lh "$APK_PATH"
    fi
else
    echo ""
    echo "❌ Build fehlgeschlagen!"
    exit 1
fi

