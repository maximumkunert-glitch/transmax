# Die besten Open-Source-Projekte für Magic: The Gathering

Die MTG-Open-Source-Szene ist überraschend lebendig: **XMage, Forge und Cockatrice** dominieren mit jeweils über 1.700 GitHub-Stars und aktiver Entwicklung bis 2026 die Kernbereiche Regel-Engine, Singleplayer und Online-Multiplayer. Ergänzt werden sie durch spezialisierte Tools für Deck-Management, Proxy-Druck und sogar KI-gestützte Kartengenerierung. Die folgende Übersicht deckt die vier zentralen Kategorien ab – von vollständigen Spielengines bis zu Asset-Generatoren – und identifiziert die relevantesten Projekte nach Popularität, Aktivität und Funktionsumfang.

---

## 1. Kartenspiel-Engine und Game Logic

Drei Projekte stechen hervor, wobei XMage und Forge die unangefochtenen Platzhirsche sind.

**XMage** (github.com/magefree/mage) ist mit **~2.200 Stars** das populärste Projekt der gesamten Szene. Die in Java geschriebene Engine implementiert vollständige Regelerzwingung für über **28.000 einzigartige Karten** und 73.000+ Reprints. XMage unterstützt Dutzende Formate – von Standard über Modern und Commander (bis 10 Spieler) bis hin zu Pauper und Oathbreaker. Die Client-Server-Architektur ermöglicht echtes Online-Multiplayer über öffentliche Server (xmage.today), inklusive Glicko-basiertem Rating-System und Turnierunterstützung (Elimination, Swiss). Mit über 50.000 Commits und 423 Contributors ist das Projekt extrem aktiv. Lizenz: MIT.

**Forge** (github.com/Card-Forge/forge) kommt auf **~2.000 Stars** und brilliert dort, wo XMage schwächelt: im Singleplayer-Erlebnis. Das Alleinstellungsmerkmal ist der **Adventure-Modus** – eine RPG-artige Kampagne mit Overworld-Exploration, KI-Gegnern und Kartensammlung. Daneben bietet Forge Quest-Modi, Sealed, Draft, Commander und Cube. Die KI ist solide, besonders bei Aggro-Strategien. Forge läuft plattformübergreifend auf Windows, Mac, Linux und **Android**. Ein innovatives Feature ist ForgeSCRIBE, ein Deep-Learning-Modell zur automatisierten Karten-Skripterstellung. Lizenz: GPL-3.0.

**Magarena** (github.com/magarena/magarena, ~437 Stars) verdient Erwähnung als historisch bedeutsames Projekt mit Fokus auf KI-Forschung. Die Engine implementierte Minimax mit Alpha-Beta-Pruning und Monte Carlo Tree Search (MCTS) – fortschrittliche Algorithmen, die Forge und XMage in dieser Tiefe nicht bieten. Seit Dezember 2019 allerdings nicht mehr aktiv gewartet.

| Projekt | Stars | Sprache | Karten | KI | Aktiv |
|---------|-------|---------|--------|-----|-------|
| **XMage** | ~2.200 | Java | 28.000+ | Ja | Sehr aktiv |
| **Forge** | ~2.000 | Java | Umfangreich | Ja (Adventure-Modus) | Sehr aktiv |
| **Magarena** | ~437 | Java/Groovy | ~14.000 | Ja (MCTS + Minimax) | Nein (seit 2019) |
| **Wagic** | ~388 | C++ | Fast alle Sets | Ja | Aktiv |
| **open-mtg** | ~145 | Python | Subset | Ja (MCTS-Forschung) | Inaktiv |
| **Grove** | ~127 | C# | ~1.118 | Ja (Min-Max) | Nein (seit 2020) |

**Wagic** (github.com/WagicProject/wagic, ~388 Stars) ist ein C++-Projekt mit ungewöhnlicher Plattformbreite: Android, iOS, Windows, macOS, Linux und sogar die **Sony PSP**. Es bietet Quest-Modi und Commander-KI, hat aber kein nennenswertes Multiplayer.

---

## 2. Deck Builder und Collection Manager – ein fragmentiertes Feld

Im Gegensatz zu den dominanten Game-Engines ist die Deck-Builder-Kategorie stärker fragmentiert. Die bekannten Plattformen Moxfield und Archidekt sind **nicht Open Source** – was Raum für kleinere Projekte schafft.

**MtgDesktopCompanion** (github.com/nicho92/MtgDesktopCompanion, **~225 Stars**) ist das mit Abstand umfangreichste Open-Source-Tool in dieser Kategorie. Die Java-Anwendung vereint Deck-Editor, Collection-Manager, Preisanalyse und Marktintegration in einem Paket. Besonders bemerkenswert: **Cardmarket-Integration** (automatisches Hinzufügen günstiger Angebote zum Warenkorb), Import aus über einem Dutzend Plattformen (TappedOut, Deckstats, MTGGoldfish, MTGTop8), Export in Formate von MTGO bis Cockatrice, sowie Alerts via Telegram, Discord und E-Mail. Ein eigenständiger HTTP-Server, Discord-Bot und Chrome-Plugin runden das Ökosystem ab. Lizenz: Apache 2.0, aktiv gewartet bis Februar 2026.

**Mtgdb** (github.com/NikolayXHD/Mtgdb, ~67 Stars) bietet eine Desktop-Anwendung mit **Lucene-basierter Suche** inklusive Intellisense und Syntax-Highlighting – ein Alleinstellungsmerkmal für Power-User. Die C#/.NET-Anwendung läuft auf Windows und Linux und exportiert in Formate kompatibel mit MTGO, Forge und XMage.

**Deck Lotus** (github.com/madeofpendletonwool/deck-lotus) ist ein neueres, vielversprechendes Projekt: ein **selbstgehosteter Web-Deck-Builder** mit Docker-Support, Multi-User-Authentifizierung (JWT + rollenbasierte Zugriffskontrolle), Drag-and-Drop-Interface und Echtzeit-Deck-Statistiken (Manakurve, Farbverteilung). Als echte Self-Hosted-Alternative zu Moxfield/Archidekt füllt es eine wichtige Lücke.

Für Entwickler interessant ist **mtg-parser** (github.com/lheyberger/mtg-parser) – eine Python-Bibliothek, die Decklisten von 9+ Plattformen (Moxfield, Archidekt, MTGGoldfish, Scryfall, TappedOut u.a.) einlesen kann. Ideal als Baustein für eigene Tools.

Spezialisierter, aber bemerkenswert elegant: der **MTGO Collection Manager** (github.com/CramBL/mtgo-collection-manager) in Rust – ein einziges Binary mit **4,2 MB RAM-Verbrauch**, das MTGO-Sammlungen mit Preishistorie von Goatbots und Cardhoarder verwaltet.

---

## 3. Online-Multiplayer: Cockatrice vs. XMage als zwei Philosophien

Die MTG-Multiplayer-Szene teilt sich in zwei grundsätzlich verschiedene Ansätze – und beide sind exzellent umgesetzt.

**Cockatrice** (github.com/Cockatrice/Cockatrice, **~1.700 Stars**) ist der Goldstandard für freiformiges Online-Spiel. Als virtueller Tisch ohne Regelerzwingung bildet es das Papier-Magic-Erlebnis ab: Spieler verwalten den Spielzustand selbst, wie am physischen Tisch. Die C++/Qt-Architektur besteht aus drei Komponenten – dem Desktop-Client (Cockatrice), dem Server (Servatrice) und dem Datenbank-Tool (Oracle). Aktuell in Entwicklung ist **Webatrice**, ein TypeScript-basierter Web-Client für browserbasierten Zugang. Cockatrice bietet Chat, Lobby-System, Deck-Editor, 30+ Sprachen und Docker-Support für eigene Server. Letzte stabile Version: 2.10.2 (April 2025).

**XMage** nimmt die Gegenposition ein: **vollständige automatische Regelerzwingung**, vergleichbar mit MTGO. Phasen, Priorität, Stack und Trigger werden automatisch abgehandelt. Das Turniersystem mit Swiss- und Elimination-Modus sowie das Glicko-Rating machen XMage zur ernsthaftesten kompetitiven Open-Source-Option.

Die Wahl zwischen beiden hängt vom Spielstil ab: Cockatrice für Commander-Runden und casual Play (wo Regelflexibilität gewünscht ist), XMage für regelkonformes kompetitives Spiel. **Forge** bietet zwar technisch Online-Multiplayer, gilt in der Community aber als unzuverlässig für diesen Zweck.

Eine vollwertige browserbasierte Open-Source-Alternative zu untap.in existiert bislang nicht – Cockatrices Webatrice-Projekt kommt dem am nächsten, befindet sich aber noch in Entwicklung.

---

## 4. Asset-Generatoren und Card Creator – von Proxy-Druck bis KI-Karten

Diese Kategorie hat in den letzten Jahren erheblich an Dynamik gewonnen, getrieben durch die Proxy-Community und generative KI.

**Card Conjurer** (github.com/Investigamer/cardconjurer, **~226 Stars**) ist der populärste visuelle Karteneditor. Die Web-App ermöglicht WYSIWYG-Kartenerstellung mit umfangreicher Template-Bibliothek für nahezu alle MTG-Kartenrahmen – von Standard über Planeswalker bis Split-Cards und DFCs. Historisch bedeutsam: Das Originalprojekt wurde im November 2022 nach einer **Wizards-of-the-Coast-Unterlassungserklärung** offline genommen; die Community (Investigamer) pflegt den Code seitdem für lokale Nutzung weiter.

**Proxyshop** (github.com/Investigamer/Proxyshop, ~131 Stars) erzeugt die **höchste Renderqualität** aller Tools – allerdings mit einer Besonderheit: Es automatisiert Adobe Photoshop via Python. Kartenbilder werden über Scryfall-Daten und PSD-Templates gerendert, mit Unterstützung für Transform, MDFC, Saga, Adventure, Mutate, Leveler und diverse Custom-Frames (Classic Modern, Stargazing, Universes Beyond). Ein Plugin-System ermöglicht Community-Templates. Patreon-finanziert und aktiv gewartet.

**Magic Set Editor 2** (github.com/twanvl/MagicSetEditor2, ~129 Stars) ist das dienstälteste Tool der Szene – ursprünglich von SourceForge, nun auf GitHub. Die C++-Desktop-Anwendung bietet Set-Management, WYSIWYG-Editing und ein gewaltiges Template-Ökosystem, das separat im Repository MagicSetEditorPacks/Full-Magic-Pack gepflegt wird.

Für den **praktischen Proxy-Druck** ist **mtg-proxies** (github.com/DiddiZ/mtg-proxies, ~74 Stars) das effizienteste Tool: Ein Python-CLI, das aus Decklisten (Text- oder Arena-Format) druckfertige PDFs mit höchster Scryfall-Scan-Auflösung generiert. Features umfassen automatische Token-Generierung, Empfehlungen für beste Printings und konfigurierbares DPI/Papierformat.

Zwei neuere KI-Projekte verdienen Aufmerksamkeit:

- **MTG Card Generator** von forrestcoward (github.com/forrestcoward/MTG-Card-Generator, ~16 Stars) generiert aus Textprompts realistische Karten mit GPT-4/GPT-o3 und DALL-E 3/FLUX/Stable Diffusion, gerendert in reinem CSS.
- **MTG Card Generator** von wingedsheep (github.com/wingedsheep/mtg-card-generator, ~14 Stars) geht einen Schritt weiter und erzeugt **komplette thematisch kohärente Sets** (260 Karten) mit synergistischen Mechaniken und KI-generierter Kunst.

| Projekt | Stars | Technologie | Fokus |
|---------|-------|------------|-------|
| **Card Conjurer** | ~226 | JS/HTML/CSS | Visueller Karten-Editor (Web) |
| **Proxyshop** | ~131 | Python + Photoshop | Höchste Renderqualität via PSD |
| **Magic Set Editor 2** | ~129 | C++ | Desktop-Klassiker, Set-Management |
| **mtg-proxies** | ~74 | Python CLI | Druckfertige Proxy-PDFs |
| **MTG Card Generator** | ~16 | C#/TypeScript | KI-generierte Einzelkarten |
| **mtg-proxy-maker** | — | TypeScript/Svelte | Vektorbasierte Karten-Rekonstruktion |

---

## Fazit: Ein reifes Ökosystem mit klaren Champions

Das Open-Source-MTG-Ökosystem hat in jeder Kategorie mindestens einen ausgereiften Champion. **XMage und Forge** sind für Gameplay praktisch gleichwertig – XMage für kompetitives Online-Spiel, Forge für die beste Singleplayer-Erfahrung mit Adventure-Modus. **Cockatrice** bleibt unangefochten für freiformiges Multiplayer. Im Deck-Building-Bereich füllt **MtgDesktopCompanion** als Feature-reichstes Tool die Lücke, die durch die Closed-Source-Natur von Moxfield und Archidekt entsteht – wobei **Deck Lotus** als Self-Hosted-Webapplikation ein Zukunftsversprechen darstellt. Die spannendste Entwicklung findet bei den Asset-Generatoren statt: KI-gestützte Tools wie die MTG Card Generators zeigen, wohin die Reise geht – von einzelnen Custom Cards bis hin zu komplett generierten, thematisch kohärenten Sets mit Dutzenden synergistischer Mechaniken.
