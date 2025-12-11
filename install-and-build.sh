#!/bin/bash
set -e

echo "=== Java 17 Installation & APK Build ==="
echo ""

# Prüfe ob Java 17 bereits installiert ist
JAVA_17_HOME=""

# Suche nach Java 17 in allen installierten JVMs
for jdk_dir in /Library/Java/JavaVirtualMachines/*/Contents/Home; do
    if [ -d "$jdk_dir" ] && [ -f "$jdk_dir/bin/java" ]; then
        VERSION=$("$jdk_dir/bin/java" -version 2>&1 | head -1)
        if echo "$VERSION" | grep -qE 'version "1[7-9]|version "2[0-9]'; then
            JAVA_17_HOME="$jdk_dir"
            break
        fi
    fi
done

# Fallback: java_home Tool
if [ -z "$JAVA_17_HOME" ]; then
    JAVA_17_HOME=$(/usr/libexec/java_home -v 17 2>/dev/null || /usr/libexec/java_home -v 1.17 2>/dev/null)
fi

# Prüfe ob es wirklich Java 17+ ist
if [ -n "$JAVA_17_HOME" ] && [ -f "$JAVA_17_HOME/bin/java" ]; then
    VERSION_CHECK=$("$JAVA_17_HOME/bin/java" -version 2>&1 | head -1)
    if ! echo "$VERSION_CHECK" | grep -qE 'version "1[7-9]|version "2[0-9]'; then
        JAVA_17_HOME=""
    fi
fi

if [ -z "$JAVA_17_HOME" ]; then
    echo "Java 17 nicht gefunden. Installiere..."
    
    if [ ! -f /tmp/openjdk17.pkg ]; then
        echo "❌ Java-Paket nicht gefunden in /tmp/openjdk17.pkg"
        echo "Bitte laden Sie Java 17 herunter von: https://adoptium.net/temurin/releases/?version=17"
        exit 1
    fi
    
    echo "Öffne Installer..."
    open /tmp/openjdk17.pkg
    
    echo ""
    echo "⚠️  Bitte installieren Sie Java 17 im Installer-Fenster."
    echo "Drücken Sie Enter, wenn die Installation abgeschlossen ist..."
    read
    
    # Warte kurz und prüfe erneut
    sleep 2
    JAVA_17_HOME=$(/usr/libexec/java_home -v 17 2>/dev/null || /usr/libexec/java_home -v 1.17 2>/dev/null)
    
    if [ -z "$JAVA_17_HOME" ]; then
        echo "❌ Java 17 immer noch nicht gefunden. Bitte prüfen Sie die Installation."
        /usr/libexec/java_home -V
        exit 1
    fi
fi

echo "✅ Java 17 gefunden: $JAVA_17_HOME"
export JAVA_HOME="$JAVA_17_HOME"
export PATH="$JAVA_HOME/bin:$PATH"

echo ""
echo "Java-Version:"
java -version 2>&1 | head -3

echo ""
echo "=== Starte APK Build ==="
cd "$(dirname "$0")/android"

./gradlew assembleDebug

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Build erfolgreich!"
    APK_PATH="app/build/outputs/apk/debug/app-debug.apk"
    if [ -f "$APK_PATH" ]; then
        echo ""
        echo "APK befindet sich unter:"
        echo "$(pwd)/$APK_PATH"
        ls -lh "$APK_PATH"
    fi
else
    echo ""
    echo "❌ Build fehlgeschlagen!"
    exit 1
fi
