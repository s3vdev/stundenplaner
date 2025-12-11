#!/bin/bash
echo "=== Java 17 Download ==="
echo ""
echo "Lade Java 17 herunter..."
cd ~/Downloads
curl -L -o openjdk17.pkg "https://api.adoptium.net/v3/binary/latest/17/ga/mac/x64/jdk/hotspot/normal/eclipse?project=jdk&package_type=pkg"
echo ""
if [ -f openjdk17.pkg ]; then
    echo "✅ Download erfolgreich!"
    echo "Öffne Installer..."
    open openjdk17.pkg
    echo ""
    echo "Bitte installieren Sie Java 17 im Installer-Fenster."
else
    echo "❌ Download fehlgeschlagen"
    exit 1
fi
