# Ozobot-Lernkarten × ZIB-Themenheft „Selbstreguliertes Lernen fördern“

Stand: 13.12.2026 · übernommen aus der lokalen Arbeitskopie `Lernkarten-SRL-ZIB` (Stand 03.12.2026) und auf den aktuellen `main` (M13–M18) übertragen

Grundlage: Lesperance, Holzmeier, Munk, Holzberger (2023): *Selbstreguliertes Lernen fördern*. Wissenschaft macht Schule, Bd. 6, Waxmann, CC BY-NC-SA 4.0 (Volltext: <https://www.pedocs.de/volltexte/2023/28190/>).
Das SRL-Konzept und das SRL-Poster des Rhein-Gymnasiums bleiben vorrangig. Das Themenheft ergänzt sie, vor allem in der Handlungsphase, die bisher „rein fachlich“ war.

## Was sich gegenüber dem bisherigen Konzept ändert

| Bisher (ROADMAP.md, Teil A) | Nach dem Themenheft |
|---|---|
| SRL nur **vor** und **nach** der Aufgabe, Programmieren und Testen „bleibt fachlich“ | Drei Phasen nach Zimmerman: **Planung – Handlung – Reflexion**. Die Handlungsphase bekommt eigene SRL-Elemente (Monitoring) |
| Ziel setzen, planen (Material, Zeit, Schwierigkeiten) | zusätzlich **Strategie wählen** und **Identifikation** (Wo gibt es so etwas wirklich?) |
| Auswerten: Ziel erreicht? Ursachen, Vorsatz | zusätzlich **Attribution** (Anstrengung und Strategie sind selbst änderbar), **Regulation** (Strategie behalten · anpassen · tauschen), Feedback |
| Strategien werden nicht eigens vermittelt | **Strategietraining**: erklären – besprechen – anwenden |
| Emotion und Motivation links und rechts | bleibt; gehört zu den motivational-affektiven Strategien |

## Zuordnung Poster ↔ Themenheft

| Phase (Zimmerman) | Strategien laut Heft | Poster-Symbol Rhein-Gymnasium | Ort in den Karten |
|---|---|---|---|
| Planung – vor dem Lernen | Planung, Identifikation | Ziel setzen | Mein Lernprozess, Plane dein Vorgehen |
| Handlung – während des Lernens | Monitoring, Wiederholung, Elaboration, Organisation | Lernstrategie anwenden, Überprüfen (laufend) | Programmieren, Überspielen und testen |
| Reflexion – nach dem Lernen | Evaluation, Regulation, Attribution, Feedback | Überprüfen, Reagieren | Auswerten, Reflexion im Team, Gesamtauswertung |
| durchgehend | motivational-affektiv | Emotionen, Motivation | Seitenspalten |

## Ideen und Stand

✅ umgesetzt (M19–M21, `assets/js/zib.js`) · 🔶 schon vorhanden durch M13–M18 · ○ offen

### Phase 1 – Planung (Schritte 3–4)
1. ✅ **Strategie wählen** im Planungsbogen: „Wie gehst du vor?“ mit vier Strategiekarten je Map, seit 14.12.2026 Mehrfachauswahl (mindestens eine Pflicht vor »Plan fertig«; Daten `zib.strategien`). Die Strategie erscheint in der Handlungsphase und wird in der Reflexion bewertet.
2. ✅ **Identifikation** rechts bei Motivation: „Wo gibt es so etwas wirklich?“ (Staubsauger-, Rasenmäher-, Liefer-, Lager-Roboter, Fahrschule, selbstfahrendes Auto, Ampel, Spielzeug). Seit 14.12.2026 auch eigene Begriffe (`zib.wozuEigen`); ebenso eigene Begriffe bei den Emotionen in »Mein Lernprozess« mit Farbe rot · grün · blau (`emotionen.eigene`). »Ist mein Ziel gut?« ist aus der Mitte entfernt, der Platz gehört den Teilzielen.
3. ✅ **Vorwissen aktivieren**: Die freie Concept Map `karten/Vorwissen.html` aus der Arbeitskopie ist nicht als zweites Werkzeug übernommen, sondern in die vorhandene Concept Map (`assets/js/concept-map.js`, M10/M15) eingearbeitet: drei Schritte im Vorwissen-Dialog (Sammeln · Verbinden · Offene Fragen, werden automatisch abgehakt), **eigene Begriffe** und **offene Fragen** als eigene Kästchen (verbindbar, Fragen grau gestrichelt), »Als Bild speichern« (PNG) in jedem Modus. Beim Auswerten erscheinen die offenen Fragen der Karte wieder („Kannst du sie jetzt beantworten?“). Die Farben bleiben die festen Äste (Bewegung, Ausgabe, Steuerung, Fehler finden) statt frei gewählter Oberbegriffe. Daten: `srl.conceptmap.eigene`.
4. ✅ **Wenn-dann-Plan** statt des freien Feldes „Und was machst du dann?“: für jede angetippte Schwierigkeit (höchstens drei) „Wenn …, dann …“. Ein schon ausgefülltes altes Feld bleibt als „Sonst noch:“ sichtbar.
5. ✅ **Vorsatz aus der letzten Karte**: Die Strategie-Wahl der letzten Karte (behalten, anpassen, tauschen) steht als Vorschlag über den Strategiekarten und ist gestrichelt markiert.

### Phase 2 – Handlung (Schritte 5–7)
1. ✅ **Testprotokoll**: Leiste über der Map, Knopf »Testprotokoll«. Je Lauf: Was hat Evo gemacht? (alles richtig · zu kurz · zu weit · falsch abgebogen · vom Blatt · Licht/Ton falsch ab Karte 5 · Sensor reagiert nicht ab Karte 9 · etwas anderes) und Was ändere ich? (eine Zahl, Richtung, Reihenfolge, Block dazu/weg, Schleife ab 8, Bedingung ab 9).
2. ✅ **Metakognitive Fragen** (Peters & Kitsantas 2010, nach dem Heft): Wenn der zweite Lauf nicht geklappt hat, einmal je Karte „Kurz nachdenken“: Was habe ich beobachtet? Was bedeutet das für mein Programm? Welche Idee habe ich jetzt? (mindestens eine Antwort).
3. ✅ **Teilziel-Leiste** unter der Map zum Abhaken während des Testens (sichtbar, sobald der Plan fertig ist; Daten `zib.teilziele` = Nummern der Teilziele). Die Teilziele lassen sich in »Mein Lernprozess« mit ▲▼ umsortieren; Häkchen und Auswertung wandern mit.
4. ✅ **Halbzeit-Check**: Beim Eintragen eines Laufs, wenn die Hälfte der geplanten Zeit seit »Plan fertig« vorbei ist und noch kein Lauf geklappt hat: „Liegst du im Plan? ja · knapp · nein“, sonst Vorschlag (Teilziel streichen, Strategie wechseln, Hilfe holen, weitermachen).
5. ✅ **Selbstinstruktion**: »Meine Strategie: …« in der Leiste über der Map, antippen zeigt einen Satz Erklärung.
6. ✅ **Hilfe holen als Strategie**: Knopf »Hilfe« in der Leiste über der Map, drei Stufen nacheinander (Partner fragen mit drei Fragen → Hinweiskarte der Map, ohne Lösung → Lehrkraft). Daten `zib.hilfe`; erscheint beim Auswerten, im Druck und im Lerntagebuch. Die Hilfeleiter in allen Schritten bleibt gestrichen.

### Phase 3 – Reflexion (Schritt 8 und Gesamtauswertung)
1. ✅ **Evaluation mit Daten**: Der Dialog »Meine Strategie auswerten« zeigt Anzahl der Läufe, nach wie vielen es geklappt hat, den häufigsten Fehler und die Halbzeit-Antwort.
2. ✅ **Attribution** in drei Gruppen: *Anstrengung* · *Strategie* (beide „selbst änderbar“) · *Material und Umstände*, dazu freiwillig „Das habe ich mir selbst erarbeitet, weil …“.
3. ✅ **Regulation**: „Deine Strategie war … → behalten · anpassen (wie?) · tauschen (gegen welche?)“. Pflicht vor »Auswertung fertig«, sobald im Plan eine Strategie gewählt wurde. Die Wahl wird zum Vorschlag in der nächsten Karte.
4. ✅ **Feedback**: Reiter »Rückmeldung« in der Lehrkraft-Ansicht; Kommentar je Karte, die Datei wird mit gleichem Namen heruntergeladen und über den schulischen Weg zurückgegeben. Nach »Lernstand laden« erscheint die Rückmeldung einmal beim Öffnen einer Karte und dauerhaft beim Auswerten. Daten `srl.cards[n].feedback`. Dazu 🔶: Die Partnerin oder der Partner ergänzt in der Reflexion im Team die Erklärung (M14).
5. ✅ **Gesamtauswertung als Lerntagebuch** (Knopf »Lerntagebuch«, Daten `srl.gesamt.tagebuch`): je Karte Ziel, Beobachtung, Erkenntnis, Gefühl als Zeitleiste; Leitfrage „Lerne ich jetzt erfolgreicher als früher?“ mit Verlauf (Läufe bis zum Ziel, Zeit, Strategien).

### Strategietraining vor Karte 4
✅ Seite `karten/Strategien.html` (Menü »Strategietraining«) „Wie Forscher und Programmierer arbeiten“ zwischen Karte 3 und 4: die drei Phasen als Kreislauf mit den Poster-Symbolen, die Strategiekarten mit je einem Ozobot-Beispiel, Mini-Quiz „Welche Strategie passt?“, danach Klassengespräch. Strategiekarten und Quiz sind mapspezifisch (14.12.2026): Jede Strategie gilt ab der ersten Map, in der sie im Plan angeboten wird (`ZB.SEIT`, z. B. Muster suchen = Schleife ab Karte 8, Sensor einzeln testen ab Karte 9). Gezeigt wird, was bis zur nächsten Map eingeführt ist (höchste fertige Map + 1, Lehrkraft kann mit `?bis=n` vorgeben); spätere Strategien erscheinen gesperrt mit „ab Karte …“, nach der letzten Map ist alles offen. Auch „Tauschen gegen …“ beim Auswerten bietet nur Strategien bis zur nächsten Map an. Die Wahl „Diese Strategie probiere ich auf Karte 4 aus“ erscheint im Plan von Karte 4 als Vorschlag. Daten `srl.strategietraining`.

### Überschneidung mit der Reflexion im Team
Die Reflexion im Team fragt „Welche Strategie hat mir geholfen?“ (vorhersagen · Schritt für Schritt testen · Map ansehen). Sie bleibt vorerst unverändert. ○ Später angleichen: dieselben Strategie-Namen verwenden oder die Frage dort durch die Strategie aus dem Plan ersetzen.

## Schrittweise Einführung

Laut Heft profitieren jüngere Lernende besonders von metakognitiven Trainings, und Lesen kostet in 5/6 viel Kraft: Auswahl statt Freitext, Satzanfänge, Symbole. Neue Elemente kommen deshalb nach und nach (`ZB.AB` in `assets/js/zib.js`):

| ab Karte | neu |
|---|---|
| 4 | Strategie wählen, Wenn-dann-Plan, Identifikation, Strategie-Leiste, Strategie auswerten (Regulation) |
| 5 | Testprotokoll |
| 6 | Halbzeit-Check, »Kurz nachdenken« |
| 7 | Attribution (»Woran lag es vor allem?«) |

## Daten

`srl.cards[n].zib` im Lernstand (siehe Kopf von `assets/js/zib.js`): `strategie`, `vorschlag`, `wenn`, `wozu`, `laeufe`, `halbzeit`, `fragen`, `attribution`, `regulation`, `fertig`. Anzeige in `karten/Druck.html?karte=n` (Abschnitt »Meine Strategie«) und in `lehrkraft.html` (Reiter »Strategien«).

## Rechte

Das Themenheft steht unter CC BY-NC-SA 4.0, derselben Lizenz wie dieses Projekt. Übernommen sind nur Ideen, mit Quellenangabe in `docs/rechte.md`; keine Abbildungen und keine Texte aus dem Heft.
