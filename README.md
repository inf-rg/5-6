# Ozobot-Lernkarten (Klassen 5/6)

Interaktive Lernkarten für den Ozobot Evo und den Editor OzoBlockly, Informatik am Rhein-Gymnasium Köln. Die Karten laufen im Browser, sind für das iPad im 4:3-Format gebaut und funktionieren ohne Installation.

**Start:** `index.html` (Willkommenskarte)

## Inhalt

| Datei | Inhalt |
|---|---|
| `index.html` | Willkommenskarte: Begrüßung, Auswahl des Evo (Ozobot01–18), Übersicht der Karten, Bedienungshilfe |
| `karten/Mein-Lernprozess.html` | SRL-Karte »Mein Lernprozess«: Ziel setzen (Mitte), begleitet von Emotionen (links) und Motivation (rechts) – wie das SRL-Poster; wählbar für jede Map-Karte (`?karte=n`). In den Map-Karten 4–12 ist sie zusätzlich als Schritt nach der Aufgabenstellung eingebaut, gefolgt vom Planungsbogen |
| `karten/Gesamtauswertung.html` | SRL-Gesamtauswertung am Ende des Lehrgangs: Überblick über alle Ziele und deren Erreichung, Gesamteinschätzung und Vorsatz für die Zukunft, Lerntagebuch über alle Maps |
| `karten/Strategien.html` | Strategietraining zwischen Karte 3 und 4: »Wie Forscher und Programmierer arbeiten« (drei Phasen, acht Strategiekarten, Quiz, Kommunikation: Team- oder Klassengespräch) |
| `karten/Karte-1_Stufen-umschalten.html` | Karte 1: Stufen im Editor umschalten |
| `karten/Karte-2_Programm-zusammenklicken.html` | Karte 2: Ein Programm aus Blöcken zusammenklicken |
| `karten/Karte-3_Programm-ueberspielen.html` | Karte 3: Programm auf Evo überspielen |
| `karten/Karte-4_Erste-Map.html` | Karte 4: Erste Map »Mein Block« mit dem echten Evo, Link zum OzoBlockly-Editor |
| `karten/Karte-5_Karnevalsfahrt.html` | Karte 5: Karnevalsfahrt um den Block – tanzen, blinken, Töne (Animation mit dem 3D-Evo) |
| `karten/Karte-6_…` bis `Karte-12_…` | Weitere Map-Karten (noch in Entwicklung): Mein Block mit Straße, Zum Training, Aufs Dach, Bleib im Gehege, Pylonen-Parcours, Fehlersuche, Rennstrecke a/b/c |
| `karten/maps/` | Maps als Bild (SVG/PNG) und zum Drucken (PDF) – ohne Lösungsblätter |
| `evo-modell/Evo-Modell.html` | Drehbares 3D-Modell des Evo mit Sensoren |
| `assets/js/karten-player.js` | Gemeinsame Steuerung aller Karten (Player mit Pause, Tempo, Startfenster) |
| `assets/js/evo-sim.js` | Evo-Objekt für Simulationen (3D-Ansicht, Fahrphysik, Sensoren) |
| `assets/js/reflexion.js` | Reflexion im Team nach jeder Map-Karte (vorerst ohne Pflichtfragen; Liste `PFLICHT` in der Datei). Kurzfassung für ein Gerät: eine Karte einmal mit `?reflexion=kurz` öffnen, `?reflexion=voll` schaltet zurück |
| `assets/js/zib.js` | SRL nach dem ZIB-Themenheft (`docs/IDEEN-ZIB.md`): Strategie wählen und Wenn-dann-Plan im Plan, Testprotokoll mit Halbzeit-Check und »Kurz nachdenken« beim Testen, Strategie auswerten (Attribution, Regulation), Teilziel-Leiste, Hilfe holen (drei Stufen), Rückmeldung der Lehrkraft, Lerntagebuch |
| `assets/js/zusatz-fehler.js` | Karte 11: Zusatz »Mehr Fehler« mit Schleife und Bedingung, Block für Block am Bildschirm prüfen |
| `demo/Ich-bin-Mustermensch.json` | Beispiel-Durchgang »Ich bin Mustermensch« über alle Karten (alle SRL-Felder ausgefüllt, ohne Lösungsprogramme). Laden über den Knopf »Beispiel« oben rechts auf der Willkommensseite (Passwort für Lehrkräfte, kein echter Schutz) oder in `lehrkraft.html` |
| `docs/ROADMAP.md` | Konzept und Roadmap: Einbindung in das selbstregulierte Lernen (SRL) |
| `docs/abgleich.md` | Abgleich der Karten mit den Editor-Stufen und Blocknamen (M18) |

## Bedienung der Karten

Alle Karten nutzen dieselbe Steuerung (`assets/js/karten-player.js`):

- **Start:** Jede Karte beginnt erst nach »Los geht's« (bzw. »Weitermachen« beim gespeicherten Schritt).
- **Titelleiste:** Schritt zurück · Schritt wiederholen · Pause/Abspielen · Schritt vor · Tempo (1× / 0,7× / 1,4×). Leertaste = Pause.
- **Arten von Schritten** (Angabe `kind` im Schritt):
  - `film` (Standard): Animation, dann Lesezeit (Balken unten auf dem Schild), dann automatisch weiter
  - `halt`: nach der Animation erscheint auf dem Schild der Knopf »Weiter«
  - `aufgabe` (oder `task:true`): wartet, bis die Aufgabe gelöst ist; danach geht es von selbst weiter
- **Pause** hält die gemeinsame Kartenuhr an: Animationen, Simulation, Mauszeiger und Lesezeit frieren ein.
- Nach dem letzten Schritt erscheint »Weiter zur nächsten Karte«.

## Nutzung

- **Online:** über GitHub Pages
- **Lokal:** Ordner herunterladen und `index.html` in Edge oder Chrome öffnen. Alle Verweise sind relativ, es wird kein Server benötigt.

## Datenschutz

Der Lernstand wird **nur auf dem eigenen Gerät** gespeichert, im Browser (Schlüssel mit dem Präfix `inf-rg-5-6:`) und auf Wunsch als JSON-Datei (Menü ☰ → „Lernstand speichern“). Es werden keine Daten an einen Server übertragen. Auf geteilten iPads: Menü ☰ → „Sichern & abmelden“. Ausführlich: [datenschutz.html](datenschutz.html).

**Lehrkraft-Ansicht:** [lehrkraft.html](lehrkraft.html) liest mehrere abgegebene Lernstands-Dateien und zeigt die Lerngruppe im Überblick (Zielerreichung, Zeit, Emotion und Motivation vorher/nachher, Vorsätze, Concept Maps, Strategien und Zusammenarbeit: Beteiligung je Map, abgeglichen mit der Datei der Partnerin oder des Partners). Die Dateien werden nur im Browser gelesen, nichts wird hochgeladen. Im Reiter »Rückmeldung« schreibt die Lehrkraft einen Kommentar je Karte und lädt die Datei mit gleichem Namen herunter, um sie zurückzugeben.

**Druckansicht:** `karten/Druck.html?karte=4` … `?karte=12` sowie `?gesamt` (mit `&alle` zusätzlich alle Karten) – erreichbar über die Links „Drucken“ in Plan, Auswertung und Gesamtauswertung.

Die Schriften (Lato, Nunito, Carlito) liegen im Repository (`assets/fonts`, SIL Open Font License 1.1). Es werden keine fremden Server angesprochen.

## Lizenz

[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.de) – Carsten Reinhardt, Rhein-Gymnasium Köln.

- **Frei nutzen und bearbeiten**, im Unterricht und überall sonst.
- **Weitergabe nur kostenlos** (nicht kommerziell) und **unter gleichen Bedingungen** – auch Bearbeitungen bleiben frei.
- **Namensnennung:** »OzoBlockly-Lernkarten« von Carsten Reinhardt, Rhein-Gymnasium Köln, https://github.com/inf-rg/5-6, CC BY-NC-SA 4.0

Ausnahmen (Marken und Block-Grafiken von Ozobot) stehen in [docs/rechte.md](docs/rechte.md). Lizenztext: [LICENSE](LICENSE).
