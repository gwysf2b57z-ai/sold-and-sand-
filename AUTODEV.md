# Automatische Weiterentwicklung – Sold und Stahl

Diese Datei steuert die **täglichen automatischen Sitzungen**. Jede Sitzung startet ohne Gedächtnis:
Lies diese Datei zuerst ganz, halte dich an die Regeln und trage am Ende deinen Lauf ins Protokoll ein.

## Zeitplan

| Zeitraum | Auftrag pro Tag |
|---|---|
| bis einschließlich **15.12.2026** | **Bug-Test:** Fehler suchen, die gefundenen beheben |
| ab **16.12.2026** | **Ein neues Feature**, das die **spielerische Tiefe** verbessert |

Maßgeblich ist das heutige Datum in Europe/Berlin.

## Regeln (für beide Phasen)

1. **Alles geht direkt auf `main`.** GitHub Pages spielt es sofort an alle aus. Deshalb gilt:
   **Ohne bestandenen Test kein Push.**
2. **Test vor jedem Push:** `node dev/smoketest.js 18 40` muss mit `ERGEBNIS: keine Fehler gefunden` enden.
   Zusätzlich muss alles, was du geändert hast, gezielt im Browser (Playwright) ausprobiert werden:
   Desktop **und** Handy (Pixel 7, hochkant).
3. **Alte Spielstände dürfen nicht kaputtgehen.** Neue Felder in `S` oder in Söldnern immer mit
   Standardwerten nachrüsten (siehe `ensureMerc`, `ecoMigrate`, `ensure…`-Funktionen). Teste das Laden
   eines Spielstands aus der Version vor deiner Änderung.
4. **Versionierung wie bisher:**
   - `sw.js`: `CACHE='sus-JJJJMMTTHHMM'` auf den aktuellen Zeitpunkt setzen (sonst bekommen Handys das Update nicht).
   - Bugfix: Commit-Titel `Sold und Stahl vNN.x: …` (`BUILD` bleibt).
   - Feature: `const BUILD` um 1 erhöhen, Commit-Titel `Sold und Stahl vNN: …`.
   - Commit-Autor: `git -c user.name="Sold und Stahl" -c user.email="noreply@example.invalid" commit …`
5. **Ein Thema pro Tag.** Lieber eine Sache gut als drei halb.
6. **Stil beibehalten:** alle Texte im Spiel auf Deutsch, im vorhandenen Ton (rau, mittelalterlich, knapp).
   Keine Namen, Figuren oder Inhalte aus anderen existierenden Spielen.
7. **Wenn der Test nach deiner Änderung fehlschlägt** und du es nicht sauber lösen kannst:
   Änderung verwerfen (`git checkout -- .`), nichts pushen und das Problem im Protokoll beschreiben.
8. **Nichts löschen**, was der Spieler schon hat (Systeme, Gegenstände, Porträts), außer es ist ein Fehler.

## Code-Aufbau und Graphify

Der Spielcode liegt **nicht mehr inline in `index.html`**, sondern in `js/` (klassische Skripte,
gleicher globaler Bereich wie früher). Ladereihenfolge: `js/manifest.json` bzw. die `<script src>`-Zeilen
in `index.html`. `js/fehlerwache.js` lädt zuerst. Kartensymbole liegen in `sprites/`.

- **Neue Datei** in `js/`: in `index.html` UND `js/manifest.json` eintragen (sw.js lädt danach vor).
- **Regel:** Beim Laden (oberste Ebene) darf keine Funktion aus einer SPÄTEREN Datei aufgerufen oder
  umhüllt werden. Zur Laufzeit ist alles erlaubt. Der Rauchtest meldet Verstöße als `… is not defined`.
- **Einhänge-Ketten:** Eine Funktion zu erweitern heißt: neue benannte Schicht
  `const name__NN_vor=name; function name__NN(…){… name__NN_vor(…) …} name=name__NN;`
  (NN = Datei-Nummer). Übersicht: `docs/architecture/hook-ketten.md`, neu erzeugen mit
  `python3 dev/hookketten.py > docs/architecture/hook-ketten.md`.
- **Fehler beim Speichern** nie still verschlucken: `catch(e){saveFailed(e,'was')}`, sonstige Fehler
  mit `errLog(art, meldung, ort)` protokollieren (sichtbar unter Spielstand → Fehlerprotokoll).

**Graphify zuerst fragen** (Connector `Graphify`, Repo `gwysf2b57z-ai/sold-and-sand-`), bevor du Code liest:
1. `graphify_find` / `query_graph`: Wo ist ein System umgesetzt?
2. `graphify_callers` und `graphify_impact`: Wer hängt an der Funktion, die du ändern willst?
   Bei Ketten (siehe oben) alle Schichten prüfen.
3. Der Graph zeigt den Stand von `main` beim letzten Index (`commitSha`). Weicht er von `HEAD` ab,
   die geänderten Dateien direkt lesen.
4. Ist Graphify nicht erreichbar, normal mit `grep` weiterarbeiten und das im Protokoll vermerken.

## Phase 1: Bug-Test (bis 15.12.)

Jeden Tag einen **anderen Bereich** gründlich prüfen. Reihenfolge (nächsten offenen nehmen, siehe Protokoll):

1. Kampf: Fähigkeiten, Talente, Statuseffekte, Flucht und Moral, Bewusstlos und Tod, Kampfende
2. Weltkarte: Reisen, Banden, Kontakt und Gefecht, Nebel, Erweitern der Karte
3. Städte und Wirtschaft: Handel, Verkauf, Lohn, Verpflegung, Kasse, Preise
4. Erzfeinde (Nemesis), Pakte, Gefangene, besetzte Festen
5. Völker, Kriege, Bündnisse, Siedlungen, Geschichte und Aufträge
6. Laufbahnen, Talentbäume, Bewährungsproben, Prägungen, Verletzungen
7. Speichern, Laden, Spielstand-Code, Sicherungen, Altstand-Migration
8. Handy-Bedienung: Kampf hochkant, Zoom, Tippen, Überläufe im Layout
9. Ausrüstung, Legendäre Gegenstände, Lager und Kaserne
10. Freier Tag: Logikfehler per Codelesen suchen (falsche Bedingungen, NaN, undefined in Texten)

Vorgehen: Code des Bereichs lesen, gezielte Playwright-Szenarien schreiben (in `dev/`), auf
`pageerror`, `NaN`, `undefined` in sichtbaren Texten, hängende Kämpfe und Layoutfehler achten.
Gefundene Fehler beheben und **vorher und nachher** belegen. Nützliche Prüf-Skripte in `dev/` behalten.

## Phase 2: Features (ab 16.12.)

Ein Feature pro Tag, das **Entscheidungen interessanter** macht, nicht nur Inhalte vermehrt.
Gute Tiefe heißt: der Spieler muss abwägen, Folgen tragen und planen.

Vor dem Bauen **prüfen, ob es so etwas schon gibt** (das Spiel ist groß). Dann das nächste offene
Feature aus der Liste nehmen oder, falls alle erledigt sind, ein eigenes im selben Geist entwerfen
und unten eintragen.

### Feature-Liste (Kandidaten)

- [ ] **Ermüdung im Kampf:** jede Aktion kostet Ausdauer; erschöpfte Söldner treffen schlechter. Rüstungsgewicht zählt.
- [ ] **Jahreszeiten:** Winter verteuert Verpflegung, verlangsamt Reisen und bringt andere Gegner und Aufträge.
- [ ] **Ruhestand von Veteranen:** alte Kämpfer können gegen Ruhm in einer Stadt aufhören und dort Vorteile geben.
- [ ] **Lehrlinge:** ein Veteran bildet einen Rekruten aus (schnellere Erfahrung, kostet den Veteranen Einsatzzeit).
- [ ] **Auftrags-Verhandlung:** Vorschuss gegen Gesamtlohn abwägen; Ruf beeinflusst den Spielraum.
- [ ] **Gelände-Taktik:** Höhenvorteil, Deckung und Engpässe wirken spürbar und werden in der Trefferchance angezeigt.
- [ ] **Beuteteilung:** Söldner erwarten Anteile; geizige Führung kostet Moral, großzügige Gold.
- [ ] **Rivalitäten und Freundschaften im Trupp** mit Wirkung im Kampf (nebeneinander stark, getrennt nervös).
- [ ] **Vorräte und Tross:** Wagen, Pfeile, Verbandszeug als knappe Ressourcen mit Gewicht.
- [ ] **Hinterhalte und Späher:** vor einem Kampf auskundschaften, um Aufstellung oder Überraschung zu gewinnen.

## Protokoll

| Datum | Phase | Bereich / Feature | Ergebnis | Version |
|---|---|---|---|---|
| 04.12.2026 | Bug-Test | Einrichtung: Rauchtest `dev/smoketest.js` (Kämpfe aller Auftragsarten, 40 Tage, 150 Zufallsklicks, Desktop + Handy) | keine Abstürze, keine JS-Fehler. Hinweis: Gegner werden alle 10 Tage stärker, das ist gewollt und kein Fehler. Spiel unverändert. | – |
