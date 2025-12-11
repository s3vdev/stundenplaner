# Stundenplaner - Ionic App

Eine moderne Stunden-Erfassungs-App mit Ionic, Angular und Capacitor.

## Features

- ✅ Zeiterfassung mit Datum, Start-/Endzeit und Pause
- ✅ Automatische Berechnung der Arbeitsstunden
- ✅ Übersicht mit Balken- und Kreisdiagrammen
- ✅ Bearbeitung und Löschung von Einträgen
- ✅ Offline-Funktionalität (LocalStorage)
- ✅ Export-Funktion (CSV/JSON/PDF) für Tage, Wochen, Monate, Jahre
- ✅ Modernes, responsives Design

## Installation

### Voraussetzungen

- Node.js (v16 oder höher)
- npm oder yarn
- Ionic CLI

### Setup

1. Dependencies installieren:
```bash
npm install
```

2. App starten (Development):
```bash
npm start
# oder
ionic serve
```

3. Für Android Build:
```bash
# Capacitor synchronisieren
npm run sync

# Android Studio öffnen
npm run android
```

## Projekt-Struktur

```
src/
├── app/
│   ├── components/        # Wiederverwendbare Komponenten
│   ├── models/           # TypeScript Models
│   ├── pages/            # App-Seiten
│   │   ├── home/         # Startseite
│   │   ├── entry/        # Zeiterfassung
│   │   └── overview/     # Übersicht & Statistiken
│   └── services/          # Services (Storage, Export)
├── assets/               # Statische Assets
├── theme/                # Theme-Variablen
└── index.html            # HTML Entry Point
```

## Verwendung

### Neue Zeiterfassung

1. Auf der Startseite "Neue Zeiterfassung" wählen
2. Datum, Start- und Endzeit eingeben
3. Pause (optional) hinzufügen
4. Speichern

### Einträge bearbeiten

1. In der Übersicht oder auf der Startseite einen Eintrag auswählen
2. Daten ändern
3. Speichern

### Export

1. In der Übersicht auf das Download-Icon klicken
2. Zeitraum und Format wählen
3. Export starten

## Build für Android APK

### Voraussetzungen
- Java JDK 17+ (Download: https://adoptium.net/temurin/releases/?version=17)

### Build-Schritte

1. Build erstellen:
```bash
npm run build
```

2. Android Platform hinzufügen (falls noch nicht vorhanden):
```bash
npx cap add android
```

3. Sync mit Android:
```bash
npx cap sync android
```

4. Debug APK bauen:
```bash
cd android
./gradlew assembleDebug
```

Die APK wird erstellt unter: `android/app/build/outputs/apk/debug/app-debug.apk`

## Technologien

- **Ionic 7** - UI Framework
- **Angular 15** - Framework
- **Capacitor 5** - Native Bridge
- **Chart.js** - Diagramme
- **LocalStorage** - Offline-Speicherung

## Lizenz

ISC

