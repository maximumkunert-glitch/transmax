# 🎮 Transmax Tycoon

Ein Aufbauspiel im Stil klassischer Handy-Tycoons – thematisch passend zum KEP-System:
vom einzelnen Fahrradkurier in Berlin zum weltweiten Logistikkonzern.

Läuft komplett im Browser, ohne Backend, ohne Framework, ohne Login.
Der Spielstand liegt im `localStorage` des Geräts.

## Starten

**Über den bestehenden Server** (empfohlen, dann ist es auch am Handy installierbar):

```bash
cd Neu
npm install
npm start          # http://localhost:3010/game/
```

Verlinkt ist es außerdem auf der Startseite (`/`) unter „🎮 Transmax Tycoon“.

**Ohne Server:** `Neu/public/game/index.html` direkt im Browser öffnen.
Funktioniert bis auf die Offline-Installation (Service Worker braucht `http(s)://`).

## Aufs Handy holen

1. Im Handy-Browser `http://<rechner-ip>:3010/game/` öffnen
2. Menü → **„Zum Startbildschirm hinzufügen“**
3. Danach startet es wie eine App im Vollbild und läuft auch ohne Netz

## Spielprinzip

| Element | Wirkung |
|---|---|
| **Aufträge** | Erscheinen laufend in der Warteschlange und verfallen nach ~110 s. Erlös steigt mit Entfernung, Gewicht und Standort-Faktor. |
| **Fahrzeuge** | 9 Klassen vom Fahrrad (25 kg) bis zum Containerschiff (2.600 t). Schneller = mehr Touren, mehr Ladung = größere Aufträge. Werden per Level freigeschaltet. |
| **Fahrer** | Begrenzen, wie viele Touren **gleichzeitig** laufen. Ohne Fahrer nützt die größte Flotte nichts. Kosten Lohn pro Minute. |
| **Reputation** | Steigt mit jeder Zustellung, sinkt bei verfallenen Aufträgen (nur wenn du sie hättest fahren können) – beeinflusst den Erlös um ±30 %. |
| **Standorte** | 10 Städte mit exponentiell steigendem Erlös-Faktor (×1 bis ×450.000). Der Hauptprogressionshebel. |
| **Ausbau** | Tempo, Erlös, Auftragseingang, Fixkosten, Auftrags-Slots, Auto-Disposition und Offline-Dauer. |
| **Börsengang** | Ab 25 Mio. € Umsatz: Reset gegen dauerhafte Aktien (+3 % Erlös, +1 % Tempo je Aktie). |
| **Offline** | Die Flotte verdient weiter – bis 4 h, mit „Nachtschicht“ bis 20 h. Mit Auto-Disposition deutlich effizienter. |

Dazu Zufallsereignisse (Stau, Dieselpreis, Großkunde, Hochsaison), 12 Erfolge und ein Live-Ticker.

## Dateien

```
game/
├── index.html            Grundgerüst (Topbar, Tabs, Sheet, Toasts)
├── game.css              komplettes UI, mobile-first, Safe-Area-tauglich
├── game.js               Spiellogik (Balance, Simulation, Rendering)
├── sw.js                 Service Worker – macht das Spiel offline-fähig
├── manifest.webmanifest  PWA-Manifest
└── icon.svg / icon-maskable.svg
```

## Balance anpassen

Alle Stellschrauben stehen gesammelt am Anfang von `game.js`:

* `CFG` – Startkapital, Fahrzeit-Skala, Auftragstakt, Löhne, Preisformel, IPO-Schwelle
* `VEHICLES` – Kosten, Tempo, Ladung, Level-Freischaltung
* `CITIES` – Preis, Entfernungs- und Gewichtsspanne, Erlös-Faktor
* `UPGRADES` – Grundpreis, Kostenwachstum, Maximalstufe
* `ACHIEVEMENTS` – Bedingung und Belohnung

> **Wichtig beim Tunen:** Das Mindestgewicht einer Stadt muss von der jeweils
> vorherigen Fahrzeugklasse noch tragbar sein. Sonst kann man sich mit einem zu
> früh gekauften Standort selbst blockieren – das Spiel weicht solchen Städten
> zwar automatisch aus (`cityWeightedPick`), aber die Kurve wird unrund.

## Spielstand

Automatisches Speichern alle 5 Sekunden sowie beim Verlassen der Seite.
Unter **Imperium → Einstellungen** lässt sich der Stand als Code exportieren,
auf einem anderen Gerät wieder einlesen oder komplett zurücksetzen.
