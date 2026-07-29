# 📱 Transmax Tycoon – Android-App

Verpackt das Spiel aus `Neu/public/game` mit [Capacitor](https://capacitorjs.com/)
in eine native Android-App. Die Web-Version bleibt die einzige Quelle – `npm run sync`
kopiert sie vor jedem Build nach `www/`. Es gibt keinen zweiten Spielstand-Code,
keine zweite Balance, keine Kopie zum Nachpflegen.

* **Paketname:** `de.transmax.tycoon`
* **minSdk 24** (Android 7) · **targetSdk 36** (Android 16)
* **Größe:** ~5 MB (Release-APK), das Spiel selbst sind davon 60 KB
* Keine Internet-Berechtigung nötig, keine Tracker, keine Konten

## Warum Capacitor und nicht eine TWA?

Für eine reine Website im App-Gewand nimmt man üblicherweise Bubblewrap/TWA.
Das setzt aber voraus, dass die PWA dauerhaft unter einer öffentlichen
HTTPS-Adresse erreichbar ist und die Domain per `assetlinks.json` verknüpft wird –
und ohne Netz startet die App dann trotzdem unzuverlässig.

Transmax Tycoon braucht keinen Server: Die Dateien liegen mit in der App, das Spiel
läuft im Flugzeugmodus, und es gibt keine Domain, die man am Leben halten muss.

## Voraussetzungen

| | |
|---|---|
| Node.js | ≥ 20 |
| JDK | 21 (`sudo apt install openjdk-21-jdk`) |
| Android SDK | Platform 36 + Build-Tools 36.0.0 |

Ohne Android Studio reichen die Command-Line-Tools:

```bash
mkdir -p ~/android-sdk/cmdline-tools && cd ~/android-sdk
curl -O https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip
unzip -q commandlinetools-linux-*.zip -d cmdline-tools && mv cmdline-tools/cmdline-tools cmdline-tools/latest
export ANDROID_HOME=~/android-sdk
yes | $ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager --licenses
$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager "platform-tools" "platforms;android-36" "build-tools;36.0.0"
```

## Bauen

```bash
cd android-app
npm install
export ANDROID_HOME=~/android-sdk

npm run apk          # Test-APK  -> android/app/build/outputs/apk/debug/app-debug.apk
npm run aab          # Play-Store-Paket (signiert, siehe unten)
npm run apk:release  # signierte APK, z. B. für Direktverteilung
```

Zum Ausprobieren auf dem eigenen Gerät reicht die Debug-APK: per USB/Cloud aufs
Handy, „Installation aus unbekannter Quelle“ erlauben, fertig.

## Signieren

**Der Play Store nimmt nur signierte Pakete – und der Schlüssel ist unersetzlich.**
Geht er verloren, kann die App nie wieder aktualisiert werden. Einmal anlegen,
sicher sichern (Passwort-Manager + Offline-Kopie), niemals ins Repo.

```bash
keytool -genkeypair -v -keystore ~/transmax-upload.jks -alias upload \
        -keyalg RSA -keysize 4096 -validity 10000
```

Dann `android-app/keystore.properties` anlegen (steht in `.gitignore`):

```properties
storeFile=/absoluter/pfad/transmax-upload.jks
storePassword=…
keyAlias=upload
keyPassword=…
```

Alternativ per Umgebungsvariablen – so macht es die CI:
`ANDROID_KEYSTORE_FILE`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.

Fehlt beides, baut Gradle den Release unsigniert und weist darauf hin.

> Aktiviere in der Play Console **Play App Signing**. Google verwaltet dann den
> eigentlichen Verteilschlüssel; dein Keystore ist nur noch der *Upload*-Schlüssel
> und kann im Notfall zurückgesetzt werden.

## Version erhöhen

Vor jedem Upload in `android/app/build.gradle`:

```gradle
versionCode 2        // muss bei JEDEM Upload steigen, ganzzahlig
versionName "1.1"    // was die Nutzer sehen
```

## Icons und Grafiken

Alle Bilder stammen aus dem SVG des Spiels:

```bash
node scripts/render-source-assets.mjs   # SVG -> assets/*.png (braucht Chromium)
npm run icons                           # assets/*.png -> Android-Ressourcen
```

In `assets/` liegen fertig auch die Store-Grafiken:
`playstore-icon.png` (512×512) und `feature-graphic.png` (1024×500).

## Was in der App anders ist als im Web

Beides kommt aus derselben Quelle; die Unterschiede erzeugt `scripts/sync-web.mjs`:

* **Kein Service Worker.** In der App liegen die Dateien ohnehin lokal – der
  Cache-first-Worker würde nach einem Update noch die alte Version ausliefern.
* **`native/app-bridge.js` kommt dazu.** Die Android-Zurück-Taste schließt erst
  offene Dialoge, geht dann zur Zentrale und beendet die App erst beim zweiten
  Druck. Außerdem wird beim Wechsel in den Hintergrund sofort gespeichert, weil
  Android die App jederzeit aus dem Speicher werfen kann.

## Play Console – Checkliste

Einmalig 25 US-$ Registrierungsgebühr; seit 2023 verlangt Google bei neuen
Privatkonten außerdem einen Test mit 12 Testern über 14 Tage vor der
Veröffentlichung. Für ein Firmenkonto (Organisation) entfällt das.

- [ ] `versionCode` erhöht, AAB mit `npm run aab` gebaut
- [ ] App-Name, Kurz- und Langbeschreibung (DE, gern auch EN)
- [ ] Icon 512×512 und Feature-Grafik 1024×500 → liegen in `assets/`
- [ ] Mindestens 2 Screenshots je Formfaktor (Handy/Tablet) – im Spiel mit dem
      Handy aufnehmen oder aus `Neu/public/game` im Browser bei 1080×1920
- [ ] **Datenschutzerklärung** mit öffentlicher URL – auch dann Pflicht, wenn die
      App keine Daten erhebt. Der Spielstand liegt nur lokal auf dem Gerät.
- [ ] Data-Safety-Formular: keine Datenerhebung, keine Weitergabe
- [ ] Inhaltsfreigabe (IARC-Fragebogen) – ohne Gewalt/Glücksspiel/Werbung
- [ ] Zielgruppe und Inhalte, Kategorie **Spiele → Simulation**
- [ ] Werbung: nein · In-App-Käufe: nein

## Fehlersuche

| Problem | Ursache |
|---|---|
| `SDK location not found` | `ANDROID_HOME` setzen oder `android/local.properties` mit `sdk.dir=…` anlegen |
| `app-release-unsigned.apk` | Kein Keystore gefunden – siehe „Signieren“ |
| Änderungen am Spiel fehlen | `npm run sync` vergessen (steckt in `npm run apk`/`aab` schon drin) |
| Weiße Seite in der App | Web-Assets nicht kopiert: prüfen, ob `www/index.html` existiert |
