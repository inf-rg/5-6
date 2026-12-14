# Ozobot-Lernkarten × Selbstreguliertes Lernen (SRL) – Konzept und Roadmap

Stand: 13.12.2026 · Grundlage: „SRL am Rhein-Gymnasium – Konzept kompakt“, „Methodenblatt Phasierung“, SRL-Poster des Rhein-Gymnasiums (alle vorrangig), DigitUS „SRL mit digitalen Medien“ (ergänzend)

---

## Grundsatz

**SRL kommt nur bei den Aufgaben zum Einsatz – als Vor- und Nachbereitung jeder Map-Aufgabe.**

- Die Karten 1–3 führen in Editor, Blöcke und Überspielen ein. Sie bleiben rein fachlich, ohne SRL-Teile.
- Jede Map-Karte (4–12) rahmt die Aufgabe mit SRL ein: **vorher** Ziel setzen und planen, **nachher** auswerten. Das Programmieren und Testen dazwischen bleibt fachlich.
- Am Ende des Lehrgangs steht die **Gesamtauswertung** über alle Maps.
- Der Lernprozess steht im Mittelpunkt und wird durchgehend von **Emotion und Motivation** begleitet (Aufbau wie das SRL-Poster: links Emotionen, Mitte Lernprozess, rechts Motivation).

---

## Teil A – Ablauf einer Map-Karte

| Schritt | Inhalt | Phase |
|---|---|---|
| 1 | Die Map | Aufgabe |
| 2 | Die Aufgabe | Aufgabe |
| 3 | **Mein Lernprozess** | SRL-Vorbereitung |
| 4 | **Plane dein Vorgehen** | SRL-Vorbereitung |
| 5 | Start (bzw. Ideen) | fachlich |
| 6 | Programmieren (Knopf »OzoBlockly-Editor öffnen«, Map drucken A4/A3) | fachlich |
| 7 | Überspielen und testen – Selbsttests, darunter Hinweis und Knopf »Zur Auswertung« | fachlich |
| 8 | **Auswerten** | SRL-Nachbereitung |

Die Karte gilt erst nach der Auswertung als erledigt. Sind Ziel und Plan ausgefüllt, führt der Knopf »Mein Plan« in der Titelleiste zurück zu diesen Formularen.

### Vorbereitung: Mein Lernprozess (Schritt 3)
- **Mitte – Ziel setzen:** eigenes Ziel, »Sehe ich Teilziele?« (ein Feld, weitere über »+«, höchstens 5), Selbstcheck an den Poster-Kriterien (individuell · in Teilziele einteilbar · realistisch · nicht zu leicht). Oben erscheint der **Vorsatz aus der letzten Auswertung**.
- **Links – Emotionen:** Gefühl in fünf Stufen; Aussagen farbig in negativ / positiv / neutral (nur solche, die *vor* dem Arbeiten zutreffen). Negative Aussage → Tipp »Aufmerksamkeitssteuerung« als Flyover, danach T-Knopf. Bei schlechtem Gefühl Tipp »Situationsauswahl«.
- **Rechts – Motivation:** Lust und Schwierigkeit 1–5, bei Bedarf Poster-Fragen »Aufgabe uninteressant?« / »Aufgabe zu schwer?«.

### Vorbereitung: Plane dein Vorgehen (Schritt 4)
Ziel aus Schritt 3 (änderbar) · Material (Evo-Nummer) · geschätzte Zeit · mögliche Schwierigkeiten und Gegenmittel. Bei vielen Teilzielen scrollt der Bogen, »Plan fertig« bleibt sichtbar.

### Nachbereitung: Auswerten (Schritt 8)
- **Mitte – Überprüfen:** Ziel und Teilziele ja / teils / nein, Selbsttest-Ergebnis, geplante gegen gebrauchte Zeit, Ursachen (die im Plan vorhergesehenen Schwierigkeiten sind markiert). **Reagieren:** »Was mache ich beim nächsten Mal anders?« – der Vorsatz erscheint in der nächsten Map-Karte.
- **Links – Emotionen:** Gefühl jetzt gegen vorher; Erleben beim Arbeiten (z. B. »Ich kam nicht weiter«) mit Flyover »Was hat dir geholfen?«.
- **Rechts – Motivation:** Zufriedenheit (Sterne), Schwierigkeit jetzt gegen vorher, »Was ist mir richtig gut gelungen?«.
- **Reflexion im Team** (`assets/js/reflexion.js`, seit 13.12.2026 ohne Pflichtfragen): erst »Allein« (Beteiligung 1–5 mit Folgefrage, eigenes Verstehen, Strategie, Frage der Karte), dann »Im Team« (Partnername und Einschätzung, Rollen, Ergänzung der Erklärung, Frage der Karte, Vereinbarung). Die Vereinbarung erscheint in der nächsten Karte unter dem Vorsatz.

### Abschluss: Gesamtauswertung
`karten/Gesamtauswertung.html`, erreichbar über das Menü und am Ende von Karte 12. Links Überblick über alle Map-Ziele (Erreichung, Teilziele, Sterne mit Verlauf, Schwierigkeit vorher → nachher, Vorsätze). Rechts Gesamteinschätzung: Hat alles so geklappt? Habe ich mich verbessert? Wie? Was nehme ich mir für die Zukunft vor?

### Daten
Alles bleibt auf dem Gerät (Browser-Speicher, Schlüssel `inf-rg-5-6:lernstand`; der alte Schlüssel `ozobot-lernstand` wird einmalig übernommen) und wird mit »Lernstand speichern« als JSON-Datei gesichert. »Sichern & abmelden« sichert die Datei und löscht danach alles vom Gerät. Druckansicht: `karten/Druck.html`, Lehrkraft-Ansicht: `lehrkraft.html`.

| Feld | Inhalt |
|---|---|
| `cards[n].data.plan`, `.checks` | Plan und Selbsttests der Map-Karte |
| `srl.cards[n].ziel` | Ziel, Teilziele, Kriterien |
| `srl.cards[n].einschaetzung` | Gefühl, Lust, Schwierigkeit vorher |
| `srl.cards[n].emotionen`, `.motivation` | Ablenkungen, Tipps, Poster-Fragen |
| `srl.cards[n].auswertung` | Ergebnis je (Teil-)Ziel, Zeit, Ursachen, Vorsatz, Sterne, Gefühl nachher |
| `srl.gesamt` | Gesamtauswertung |

---

## Teil B – Rahmenbedingungen

| Thema | Festlegung |
|---|---|
| **Lizenz** | CC BY-NC-SA 4.0 für alle eigenen Inhalte (`LICENSE`, `docs/rechte.md`) |
| **Rechte Dritter** | Block-Grafiken aus dem OzoBlockly-Editor (Karten 1–3) ungeklärt → Freigabe bei Ozobot anfragen oder eigene Blöcke zeichnen. Editor-Nachbau heißt »Ozos Editor« mit eigenem Logo. SRL-Symbole: eigener Mondrian-Satz (`assets/srl/*.svg`) statt der Plakatsymbole. |
| **Schülerdaten** | nur auf dem Gerät, kein Upload; Abgabe der JSON-Datei über schulische Wege |
| **Lösungen** | Musterlösungen nur lokal (`Lernkarten\Maps`), nicht im Repository |
| **Technik** | statische HTML-Dateien, nur relative Pfade, klassische `<script>`-Dateien, kein Build-Schritt; läuft über Pages und lokal per `file://` |
| **Versionen** | Git-Historie; Sicherungs-Builds auf Aufforderung unter `Lernkarten\Builds\Build-NNN_Datum` |
| **iPad / Safari** | Browser-Speicher kann nach Tagen ohne Besuch gelöscht werden → JSON-Datei ist die verbindliche Sicherung |

Gemeinsamer Code: `assets/js/karten-player.js` (Ablaufsteuerung, Tempo, Pause), `assets/js/lernstand.js` (Speicherschlüssel, »Sichern & abmelden«, Datenschutzhinweis), `assets/js/srl-daten.js` (SRL-Texte, Material und Schwierigkeiten je Map, Lernpfad und Begriffe der Concept Map, Auslesen für Druck- und Lehrkraft-Ansicht), `assets/js/concept-map.js` (Concept Map: Bearbeiten, Einbindung, Zeichnen für Druck und Lehrkraft), `assets/js/reflexion.js` (Reflexion im Team: Formular, Pflicht, Vereinbarung, Rollen-Hinweis), `assets/js/evo-sim.js` (3D-Evo), `assets/js/zib.js` (SRL nach dem ZIB-Themenheft: Strategie, Wenn-dann-Plan, Testprotokoll, Strategie-Auswertung), `assets/srl/` (SRL-Symbole, Mondrian-Satz). Prüfung: `tools/pruefen.py` (GitHub Action).

---

## Teil C – Roadmap

### Stand am 13.12.2026

| Meilenstein | erledigt |
|---|---|
| M0 Grundlage | 5 von 5 |
| M1 SRL-Vorbereitung in den Map-Karten | 6 von 6 |
| M2 SRL-Nachbereitung in den Map-Karten | 6 von 6 |
| M3 Gesamtauswertung | 4 von 4 |
| M4 Lernstand und Datenschutz | 7 von 7 |
| M5 Lehrkraft-Ansicht | 3 von 3 |
| M6 Rechte und Bereitstellung | 5 von 7 |
| M7 Qualität und Inhalte | 5 von 7 |
| M8 Lernpfad festschreiben | 3 von 3 |
| M9 Concept Map als Baustein | 3 von 4 |
| M10 Concept Map in allen Map-Karten | 4 von 4 |
| M11 Karten 6–12 fertigstellen | 1 von 3 |
| M12 Erprobung und nächste Einheit | 0 von 3 |
| M13 Konzeptdaten hinterlegen | 9 von 9 |
| M14 Reflexion im Team | 10 von 10 |
| M15 Concept Map nach dem Konzept | 6 von 6 |
| M16 Reflexion in Druck, Lehrkraft-Ansicht, Gesamtauswertung | 3 von 3 |
| M17 Kartenspezifische Teile | 6 von 6 |
| M18 Abgleich und Erprobung | 4 von 5 |
| M19 ZIB: Planung | 5 von 5 |
| M20 ZIB: Handlung | 6 von 6 |
| M21 ZIB: Reflexion | 7 von 7 |
| M22 ZIB: Strategietraining und Erprobung | 1 von 3 |
| **Gesamt** | **109 von 122 (89 %)** |

### M0 – Grundlage
- [x] Repository `inf-rg/5-6`, Pages, `.nojekyll`, README
- [x] Lizenz CC BY-NC-SA 4.0
- [x] `docs/rechte.md` mit Herkunft und Freigabestatus
- [x] Gemeinsame Ablaufsteuerung `karten-player.js` (Los geht's, Pause, Tempo, Zurück/Weiter)
- [x] Alle Pfade relativ, Karten laufen über Pages und lokal

### M1 – SRL-Vorbereitung in den Map-Karten
- [x] »Mein Lernprozess« als Schritt nach der Aufgabenstellung (Karten 4–12)
- [x] Emotionen (farbig gruppiert, Flyover-Tipps mit T-Knopf) und Motivation (Poster-Fragen)
- [x] Teilziele mit »+«, Selbstcheck an den Poster-Kriterien
- [x] Planungsbogen mit dem Ziel aus »Mein Lernprozess«
- [x] Vorsatz aus der letzten Auswertung wird angezeigt
- [x] Knopf »Mein Plan« zurück zu den Formularen

### M2 – SRL-Nachbereitung in den Map-Karten
- [x] Hinweis und Knopf »Zur Auswertung« im Testschritt
- [x] Auswertung: Überprüfen (ja / teils / nein, Zeit, Ursachen) und Reagieren (Vorsatz)
- [x] Emotion und Motivation nachher im Vergleich zu vorher
- [x] Karte gilt erst nach der Auswertung als erledigt
- [x] Scrollbereiche bei vielen Teilzielen, Knöpfe reagieren sofort
- [x] Druckansicht / PDF von Plan und Auswertung (Schulplaner, Abgabe) – `karten/Druck.html?karte=n`

### M3 – Gesamtauswertung
- [x] Überblick über alle Ziele und ihre Erreichung, Sterne-Verlauf, Vorsätze
- [x] Gesamteinschätzung (geklappt? verbessert? wie? Vorsatz für die Zukunft)
- [x] Menüeintrag und Weiterleitung am Ende von Karte 12
- [x] Druckansicht / PDF – `karten/Druck.html?gesamt`, mit `&alle` samt allen Karten

### M4 – Lernstand und Datenschutz
- [x] Automatisches Speichern im Browser
- [x] Export und Import als JSON-Datei (»Lernstand speichern / laden«)
- [x] »Neu beginnen«
- [x] Präfix für den Speicherschlüssel `inf-rg-5-6:` mit Übernahme der alten Daten (`assets/js/lernstand.js`)
- [x] »Sichern & abmelden« für geteilte iPads (erst Datei sichern, dann vom Gerät löschen)
- [x] Datenschutzhinweis im Menü und Seite `datenschutz.html`
- [x] Schriften (Lato, Nunito, Carlito) lokal ausliefern statt über Google Fonts (`assets/fonts`, `assets/css/fonts.css`)

### M5 – Lehrkraft-Ansicht `lehrkraft.html`
- [x] Mehrere JSON-Dateien per Dateiauswahl oder Ablegen laden, Verarbeitung nur im Browser
- [x] Übersicht der Lerngruppe: Zielerreichung je Map, geplante gegen gebrauchte Zeit, Emotion und Motivation vorher/nachher, Vorsätze
- [x] Hinweis »kein Speichern, kein Upload«

### M6 – Rechte und Bereitstellung
- [x] Eigenes Editor-Logo »Ozos Editor«, kein fremdes Logo im Editor-Knopf
- [x] Musterlösungen nur lokal, per `.gitignore` ausgeschlossen
- [x] Rechteliste aktuell (OzoBlockly-Blöcke als ungeklärt markiert)
- [ ] Freigabe der Block-Grafiken bei Ozobot anfragen – oder eigene Blöcke zeichnen (Karten 1–3)
- [x] Freigabe der SRL-Plakatsymbole durch das SRL-Team (Dezember 2026)
- [x] Plakatsymbole durch eigene SRL-Symbole im Mondrian-Stil ersetzt (SVG, 03.12.2026)
- [ ] Bereitstellungsweg festlegen: öffentliche Pages oder privates Repository + Schulplattform (LMS/Teams)

### M7 – Qualität und Inhalte
- [x] Musterlösungen (grafisch, A4 und A3) für alle Maps
- [x] Sicherungs-Builds auf der Festplatte
- [x] Karten 4–12 mit Maps, Druckvorlagen und Editor-Stufe
- [ ] Erprobung auf iPad (Safari) und mit echtem Evo, Musterlösungen testen
- [x] Material und Schwierigkeiten im Plan je Map (zentral in `assets/js/srl-daten.js`)
- [ ] Hinweis »Noch im Entwicklungsstadium!« auf den Karten 6–12 entfernen, wenn fertig
- [x] Automatische Prüfung (absolute Pfade, tote Links, Module): `tools/pruefen.py` als GitHub Action

### Programmier-Roadmap: Lernpfad und Concept Map (ab 03.12.2026)

Lernpfad in sechs Abschnitten: A Einführung (Karten 1–3) · B Sequenz (4–7, Stufe 2) · C Schleife (8) · D Sensoren (9–10, Stufe 3–4) · E Fehler finden (11) · F Abschluss (12, Stufe 5). Jede Karte bringt neue Begriffe für die Concept Map und einen Kann-Satz. Die Lernenden bauen ihre Concept Map selbst: In »Mein Lernprozess« markieren sie die Begriffe, die sie für die Map brauchen (Vorwissen), in »Auswerten« bauen sie die neuen Begriffe der Karte ein und verbinden sie mit bekannten (Pflicht vor »Auswertung fertig«).

Daten: `srl.conceptmap` (Knoten mit Position, Verbindungen mit Beschriftung) und `srl.cards[n].conceptmap.brauche`.

#### M8 – Lernpfad festschreiben
- [x] Abschnitt, Editor-Stufe, neue Begriffe und Kann-Satz je Karte in `assets/js/srl-daten.js` (`SRLD.LERNPFAD`, `SRLD.BEGRIFFE`)
- [x] Editor-Stufe jeder Karte mit `Befehle\Stufe 1–5` abgleichen (M18, `docs/abgleich.md`)
- [x] Kann-Satz im Schritt »Die Aufgabe«, in der Concept Map beim Auswerten und in der Druckansicht

#### M9 – Concept Map als Baustein
- [x] `assets/js/concept-map.js`: Begriffe aus der Ablage legen, ziehen, verbinden, beschriften (feste Auswahl, keine Tastatur), löschen; 4:3, keine Scrollbalken
- [x] Speichern unter `srl.conceptmap` im Lernstand, damit auch in der JSON-Datei
- [x] Getestet in Karte 4 und 8 (Browser, 1024 × 768)
- [ ] **Fertig, wenn:** Ein Durchlauf von Karte 4 bis 8 auf dem iPad eine Karte mit fünf verbundenen Begriffen ergibt

#### M10 – Concept Map in allen Map-Karten
- [x] »Mein Lernprozess«: Knopf »Concept Map: Was brauche ich?« (Karten 4–12 und `karten/Mein-Lernprozess.html`)
- [x] »Auswerten«: Zeile »Concept Map« mit Stand; die Auswertung ist erst fertig, wenn die neuen Begriffe eingebaut sind
- [x] Gesamtauswertung: Knopf »Meine Concept Map«; Druck `karten/Druck.html?gesamt` mit dem ganzen Bild, `?karte=n` mit neuen Begriffen, Vorwissen und Kann-Satz
- [x] Lehrkraft-Ansicht: Reiter »Concept Maps« (welche Begriffe die Gruppe verbunden hat, Karte je Kind)

#### M11 – Karten 6–12 fertigstellen
- [ ] Inhalte nach dem Lernpfad, Hinweis »Noch im Entwicklungsstadium!« entfernen
- [x] Karte 11 als Wiederholung: Fehler aus den Abschnitten B bis D (Map: B, Zusatz »Mehr Fehler«: C und D, M17)
- [ ] Erprobung mit echtem Evo und Musterlösungen (nur lokal)

#### M12 – Erprobung und nächste Einheit
- [ ] Erprobung in einer Lerngruppe, Rückmeldung zu Concept Map und Zeitbedarf
- [ ] Sicherungs-Build anlegen
- [ ] Ausblick: zweite Einheit mit eigener Problemfrage in Stufe 4–5 (Variablen, Funktionen)

### Programmier-Roadmap: Reflexion und Concept Map nach dem Konzept (ab 06.12.2026)

Grundlage: »Voraussetzungen und Concept-Map-Stichworte Ozobot Evo« (Leitfragen, Vorwissen-Knoten, Äste, Verbindungswörter, Reflexion im Zweierteam). Festlegungen (06.12.2026): **ein Lernstand pro Person**; **Freitext in jeder Bearbeitungsstufe der Concept Map**; **die Concept Map und die Reflexion sind Pflicht** vor »Auswertung fertig«; **Vorhersage** in der Reflexion von Karte 7 als genehmigte Ausnahme. Den Teil »Individuum« füllt jede Person allein auf dem eigenen Gerät aus, den Teil »Team« nach dem Gespräch mit der Partnerin oder dem Partner.

#### M13 – Konzeptdaten hinterlegen (`assets/js/srl-daten.js`)
- [x] `LERNPFAD[n].leitfrage` (planen, auswerten) für die Karten 4–12
- [x] `LERNPFAD[n].vorwissen`: vorgeschlagene Vorwissen-Knoten je Karte
- [x] `LERNPFAD[n].reflexion` (individuum, team): Zusatzfrage je Karte
- [x] `SRLD.REFLEXION`: feste Rahmenfragen (Beteiligung 1–5 mit Folgefragen, Verstehen, Strategie, Rollen, Vereinbarung, Kurzfassung)
- [x] `SRLD.ASTE` (Programm, Bewegung, Ausgabe, Steuerung, Fehler finden) und `ast` je Begriff
- [x] Begriffe ergänzt: Editor, mm, Sekunden, Wiederholung, Sensor, rückwärts, »Wiederhole, bis …«, Sprache, testen, beobachten, verbessern; Blocknamen (`bloecke`) laut Konzept, in M18 mit dem Editor abgeglichen
- [x] Verbindungswörter nach dem Konzept (11, »endet, wenn« als ein Eintrag); ältere Wörter in gespeicherten Karten bleiben sichtbar
- [x] Wortauswahl für Verbindungen in der Ablage (die Fußzeile ist für 11 Wörter zu schmal); Ablage scrollt bei vielen Begriffen
- [x] Karte 10: Stufe 3–4, neuer Pflicht-Begriff »Wiederhole, bis …«

#### M14 – Reflexion im Team als Baustein (`assets/js/reflexion.js`, Schritt »Auswerten«)
- [x] Teil »Individuum« allein auf dem eigenen Gerät
- [x] Beteiligungsskala 1–5 mit der Folgefrage je Wert
- [x] Eigenes Verstehen und Strategie
- [x] Teil »Team«: Partnername, dessen Skalenwert, Rollen mit Wechsel, eine Vereinbarung
- [x] Zusatzfrage der Karte (`LERNPFAD[n].reflexion`)
- [x] Kurzfassung (Skala, eine Folgefrage, Vereinbarung): Lehrkraft öffnet auf dem Gerät einmal eine Karte mit `?reflexion=kurz` (`?reflexion=voll` schaltet zurück)
- [x] Vereinbarung in »Mein Lernprozess« der nächsten Karte
- [x] Hinweis »Rollen nach jedem Test wechseln« im Testschritt
- [x] Daten: `srl.cards[n].reflexion = { individuum, team, kurz, fertig }`, Partnername im Lernstand (`partner`)
- [x] Pflicht: »Auswertung fertig« erst nach »Reflexion fertig« (13.12.2026 aufgehoben: keine Pflichtantworten, Pflichtfragen legt Carsten später fest)

#### M15 – Concept Map nach dem Konzept (`assets/js/concept-map.js`)
- [x] Leitfragen in den Dialogen »Vorwissen« und »Auswerten«
- [x] Vorgeschlagene Vorwissen-Knoten hervorheben
- [x] Farbe je Ast, Startposition neuer Begriffe nach Ast
- [x] Neue Begriffe gelb hervorheben
- [x] Blocknamen nach dem Abgleich mit dem Editor anzeigen: unter dem Begriff und im Kasten »… im Editor«
- [x] Freitext in jeder Bearbeitungsstufe (Vorwissen, Auswerten, Ansehen): eigenes Verbindungswort neben der festen Auswahl

#### M16 – Reflexion in Druck, Lehrkraft-Ansicht und Gesamtauswertung
- [x] `Druck.html?karte=n`: Reflexion Individuum und Team
- [x] `lehrkraft.html`: Reiter »Zusammenarbeit« (Teams über den Partnernamen, Beteiligung nebeneinander, Rollenwechsel, Vereinbarungen)
- [x] Gesamtauswertung: Beteiligung und Vereinbarung je Map; Druck `?gesamt` mit Tabelle »Unsere Zusammenarbeit«; Karte 12 zeigt in der Reflexion den Verlauf seit Karte 4

#### M17 – Kartenspezifische Teile (ergänzt M11)
- [x] Karte 7: Vorhersage der Gesamtwartezeit im Testschritt (vor dem Test, ohne Tastatur), Vergleich mit der Beobachtung in der Reflexion (Pflicht in der vollen Fassung)
- [x] Karte 8: beide Lösungen in der Reflexion festhalten (vor der Schleife, Schleife × n, danach) und vergleichen
- [x] Karte 10 entlasten: Sprachausgabe »black« als Zusatz, zählt nicht für »geschafft«
- [x] Karte 11: Fehler mit Schleife und Bedingung als Zusatz »Mehr Fehler« (`assets/js/zusatz-fehler.js`), Fehlerarten in der Reflexion benennen
- [x] Differenzierung: Karte 4 »Leichter: Stufe 1«, Karte 6 »Zusatz: Stufe 4« (Links zum Editor), Karte 12 Strecken a/b/c zu zweit vergleichen
- [x] Stolpersteine des Konzepts in `PLAN` übernommen (hinten angehängt, damit gespeicherte Auswahlen gültig bleiben)

#### M18 – Abgleich und Erprobung (ergänzt M8 und M12) – Ergebnis in `docs/abgleich.md`
- [x] Karten 1–3 und 5 mit dem Lernpfad abgeglichen (gedruckte Arbeitskarten dazu lagen nicht vor)
- [x] Editor-Stufen mit den Befehls-Dateien der Stufen 1–5 abgeglichen: alle Karten passen
- [x] Zeitbedarf der Reflexion wird gespeichert und in der Lehrkraft-Ansicht angezeigt (Reiter »Zusammenarbeit«)
- [ ] Zeitbedarf (5–10 Minuten je Karte) in der Erprobung messen
- [x] Blocknamen der Begriffe mit dem Editor abgeglichen (»repeat until« und »move backward« am Editor bestätigt)

### SRL nach dem ZIB-Themenheft (ab 13.12.2026)

Grundlage: Lesperance, Holzmeier, Munk, Holzberger (2023): *Selbstreguliertes Lernen fördern* (CC BY-NC-SA 4.0). Drei Phasen nach Zimmerman: Planung – Handlung – Reflexion. Damit bekommt die Handlungsphase (Programmieren und Testen) eigene SRL-Elemente. Ideen, Zuordnung zum Poster und Stand: `docs/IDEEN-ZIB.md`. Baustein: `assets/js/zib.js`, Daten `srl.cards[n].zib`. Neue Elemente kommen schrittweise (Karte 4: Strategie, 5: Testprotokoll, 6: Halbzeit und »Kurz nachdenken«, 7: Attribution).

#### M19 – Planung
- [x] Strategie wählen im Planungsbogen (vier Strategien je Map, mehrere wählbar, mindestens eine Pflicht vor »Plan fertig«)
- [x] Wenn-dann-Plan für die angetippten Schwierigkeiten statt des freien Feldes
- [x] Identifikation »Wo gibt es so etwas wirklich?« in »Mein Lernprozess« (Motivation)
- [x] Vorschlag aus der Strategie-Auswertung der letzten Karte
- [x] Vorwissen-Concept-Map aus der Arbeitskopie (`Vorwissen.html`) in die vorhandene Concept Map übernommen: drei Schritte, eigene Begriffe, offene Fragen (beim Auswerten wieder gezeigt), »Als Bild speichern« (PNG); Daten `srl.conceptmap.eigene`

#### M20 – Handlung
- [x] Leiste über der Map: »Meine Strategie« (antippen = Erklärung) und »Testprotokoll«
- [x] Testprotokoll je Lauf (Ergebnis, Änderung, freiwillig genauer)
- [x] Halbzeit-Check nach der Hälfte der geplanten Zeit
- [x] »Kurz nachdenken« nach dem zweiten nicht erfolgreichen Lauf (einmal je Karte)
- [x] Teilziel-Leiste zum Abhaken während des Testens (unter der Map, sobald der Plan fertig ist); Teilziele in »Mein Lernprozess« mit ▲▼ verschiebbar
- [x] Hilfe holen als Strategie (Partner → Hinweiskarte → Lehrkraft), Knopf in der Leiste über der Map, Hinweiskarten je Map ohne Lösung

#### M21 – Reflexion
- [x] »Meine Strategie auswerten« in »Auswerten« (rechte Spalte), Daten aus dem Testprotokoll
- [x] Attribution in drei Gruppen (Anstrengung, Strategie, Material und Umstände)
- [x] Regulation (behalten · anpassen · tauschen), Pflicht vor »Auswertung fertig«
- [x] Druckansicht `Druck.html?karte=n`: Abschnitt »Meine Strategie«
- [x] Lehrkraft-Ansicht: Reiter »Strategien«
- [x] Feedback der Lehrkraft je Karte: Lehrkraft-Ansicht, Reiter »Rückmeldung«, Datei mit Kommentar herunterladen; die Lernenden sehen sie nach »Lernstand laden« und beim Auswerten
- [x] Gesamtauswertung als Lerntagebuch mit Verlauf (Läufe bis zum Ziel, Zeit, Strategien), Leitfrage »Lerne ich jetzt erfolgreicher als früher?«, auch im Gesamtdruck

#### M22 – Strategietraining und Erprobung
- [x] Seite »Wie Forscher und Programmierer arbeiten« (`karten/Strategien.html`, Menü »Strategietraining«): Kreislauf der drei Phasen, acht Strategiekarten, Quiz, Kommunikation (Team- oder Klassengespräch); Wahl für Karte 4 erscheint im Plan als Vorschlag
- [ ] Strategie-Frage der Reflexion im Team an die Strategien aus dem Plan angleichen
- [ ] Erprobung: Zeitbedarf und Lesemenge in Klasse 5/6 prüfen

### Bewusst nicht (mehr) geplant
- SRL in den Einführungskarten 1–3 (früher: Pilot in Karte 1)
- Phasenleiste und Poster-Knöpfe in jeder Karte (Emotion/Motivation sind jetzt Teil von »Mein Lernprozess« und »Auswerten«)
- Dialoge »Vorhersage« und »Hilfeleiter« in allen Aufgabenschritten (Ausnahme nach dem Konzept: Vorhersage als Frage in der Reflexion von Karte 7)
- Neues Datenformat (Schema v2): das bestehende Format wird um `srl` erweitert

---

## Offene Entscheidungen

1. [x] **Rechte Schulmaterial:** Plakatsymbole vom SRL-Team freigegeben
2. [x] **Lizenz:** CC BY-NC-SA 4.0
3. [ ] **iPads:** persönlich oder geteilt? (bestimmt, ob »Sichern & abmelden« nötig ist)
4. [ ] **Abgabeweg** der JSON-Dateien an die Lehrkraft (z. B. Teams-Aufgabe)
5. [x] **Repository-Konto:** Schul-Organisation `inf-rg`
6. [ ] **Ozobot-Blöcke:** Freigabe anfragen oder eigene Blöcke
7. [ ] **Bereitstellung:** öffentlich (Pages) oder nur über die Schulplattform
