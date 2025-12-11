#!/bin/bash

echo "=== Java 17 Installation ==="
echo ""
echo "Java-Paket wurde bereits heruntergeladen: /tmp/openjdk17.pkg"
echo ""
echo "Installiere Java 17..."
echo "(Sie werden nach Ihrem Passwort gefragt)"
echo ""

if [ -f /tmp/openjdk17.pkg ]; then
    echo "Öffne Installer (manuelle Installation erforderlich)..."
    open /tmp/openjdk17.pkg
    echo ""
    echo "Bitte installieren Sie Java im Installer-Fenster."
    echo "Drücken Sie Enter, wenn die Installation abgeschlossen ist..."
    read
else
    echo "❌ Java-Paket nicht gefunden!"
    exit 1
fi

echo ""
echo "=== Installation abgeschlossen ==="
echo ""
echo "Prüfe Java-Installation..."
/usr/libexec/java_home -V 2>&1 | head -5

echo ""
echo "=== APK Build starten ==="
cd "$(dirname "$0")/android"

# Finde Java 17 oder höher
JAVA_17_HOME=$(/usr/libexec/java_home -v 17 2>/dev/null)
if [ -z "$JAVA_17_HOME" ]; then
    JAVA_17_HOME=$(/usr/libexec/java_home -v 1.17 2>/dev/null)
fi
if [ -z "$JAVA_17_HOME" ]; then
    # Suche nach Java 17 in verschiedenen Pfaden
    JAVA_17_HOME=$(find /Library/Java/JavaVirtualMachines -name "*17*" -type d 2>/dev/null | head -1)
    if [ -n "$JAVA_17_HOME" ]; then
        JAVA_17_HOME="$JAVA_17_HOME/Contents/Home"
    fi
fi

if [ -z "$JAVA_17_HOME" ]; then
    echo "❌ Java 17 nicht gefunden!"
    echo "Bitte installieren Sie Java 17 von: https://adoptium.net/temurin/releases/?version=17"
    exit 1
fi

echo "Verwende Java: $JAVA_17_HOME"
export JAVA_HOME="$JAVA_17_HOME"
export PATH="$JAVA_HOME/bin:$PATH"

# Prüfe Java-Version
java -version

./gradlew assembleDebug

echo ""
echo "=== Fertig! ==="
echo "APK befindet sich unter: android/app/build/outputs/apk/debug/app-debug.apk"

